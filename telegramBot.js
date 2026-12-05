const TelegramBot = require('node-telegram-bot-api'); //telegram bot libary
const fs = require('fs'); //fsystem module for r/w and create automatically folder
const path = require('path');
const axios = require('axios'); // For downloading image from telegram files
const { classifyWasteImage } = require('./services/mlService'); 

// Store active user sessions: chat_id -> { step, imagePath, wasteType, location, etc... }
const sessions ={};

const uploadDir = path.join(__dirname, 'public/images'); //waste images frm telegram is stored in the directory public/images. If the folder doesn't exist, create it. This is where we'll save images sent by users through Telegram.
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

function initTelegramBot(db, io) { //start the bot 
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token) {
        console.warn('Telegram bot token not provided in .env. Telegram Bot will not start.');
        return;
    }

    const bot = new TelegramBot(token, { polling: true }); //constantly cheack for new msg

    bot.onText(/\/start/, (msg) => {  //run send the start
        const chatId = msg.chat.id;
        sessions[chatId] = { step: 1 };
        bot.sendMessage(chatId, "Welcome to the GreenX Waste Reporting Bot! 🌍\n\nLet's report some waste. Please send me a photo of the waste.");
    });

    bot.on('message', async (msg) => { //all msgsend to bot
        const chatId = msg.chat.id;

        // Ignore commands
        if (msg.text && msg.text.startsWith('/')) return;

        const session = sessions[chatId];

        if (!session) {
            return bot.sendMessage(chatId, "Please type /start to report a waste issue.");
        }

        switch (session.step) {  //step absed flow 
            case 1:
                // Expecting a photo
                if (!msg.photo) {
                    return bot.sendMessage(chatId, "Please send a photo of the waste first.");
                }
                try {
                    // Get highest resolution photo (last in array)
                    const fileId = msg.photo[msg.photo.length - 1].file_id;
                    const filePathRes = await bot.getFileLink(fileId);

                    // Download the image
                    const filename = `telegram_${Date.now()}_${chatId}.jpg`;
                    const destPath = path.join(uploadDir, filename);

                    const response = await axios({
                        url: filePathRes,
                        responseType: 'stream',
                    });


                    const writer = fs.createWriteStream(destPath);  //save image to disk
                    response.data.pipe(writer);

                    await new Promise((resolve, reject) => {
                        writer.on('finish', resolve);
                        writer.on('error', reject);
                    });

                    // CLASSIFY IMAGE BEFORE PROCEEDING
                    let mlDetectedType = null;
                    let plasticTypeStr = null;
                    try {
                        const mlResult = await classifyWasteImage(destPath, 'Mixed');  //send data to ml model ml cheack and return
                        if (mlResult.mlDetectedType === null && mlResult.message !== 'ML service unavailable') {
                            // It is NOT waste
                            fs.unlinkSync(destPath);
                            return bot.sendMessage(chatId, "Provide a valid Waste Image");
                        }
                        mlDetectedType = mlResult.mlDetectedType;
                        plasticTypeStr = mlResult.plasticType;
                    } catch (e) {
                        console.error("ML service unreachable from Telegram bot.");
                    }

                    session.imageName = filename;
                    session.mlDetectedType = mlDetectedType; // Store for next step
                    session.plasticType = plasticTypeStr;
                    session.step = 2; // Next step

                    const typesMarkup = {
                        reply_markup: {
                            keyboard: [
                                [{ text: 'Plastic' }, { text: 'Organic' }],
                                [{ text: 'Hazardous' }, { text: 'Mixed' }]
                            ],
                            one_time_keyboard: true,
                            resize_keyboard: true
                        }
                    };
                    bot.sendMessage(chatId, "Photo received! 📸\nWhat type of waste is this?", typesMarkup);
                } catch (error) {
                    console.error("Error downloading telegram photo:", error);
                    bot.sendMessage(chatId, "Sorry, there was an error processing your photo. Start over with /start.");
                    delete sessions[chatId];
                }
                break;

            case 2:
                // Expecting waste type
                const validTypes = ['Plastic', 'Organic', 'Hazardous', 'Mixed'];
                if (!msg.text || !validTypes.includes(msg.text)) {  //if it is not valid type then ask again and delete the image from disk and start over
                    return bot.sendMessage(chatId, "Please select a valid waste type from the keyboard below.");
                }

                session.wasteType = msg.text;

                // Enforce exact match if ML identified a type (and service was available)
                if (session.mlDetectedType !== null && session.mlDetectedType !== "Can't Predict") {
                    let typeMatches = false;
                    if (session.mlDetectedType === 'Organic' && session.wasteType === 'Organic') typeMatches = true;
                    if (session.mlDetectedType === 'Recyclable' && (session.wasteType === 'Plastic' || session.wasteType === 'Mixed' || session.wasteType === 'Hazardous')) typeMatches = true;
                    
                    if (!typeMatches) {
                        const destPath = path.join(uploadDir, session.imageName);
                        if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
                        delete sessions[chatId];
                        return bot.sendMessage(chatId, "Give a valid waste image ", { reply_markup: { remove_keyboard: true } });
                    }
                }

                session.step = 3; // Next step

                bot.sendMessage(chatId, "Got it! 🗑️\nNow, please send me the location (you can type the address or send a location pin).", {
                    reply_markup: { remove_keyboard: true }
                });
                break;

            case 3:
                // Expecting location
                if (!msg.text && !msg.location) {
                    return bot.sendMessage(chatId, "Please send a location text or pin.");
                }

                let locationText = "";
                if (msg.location) {
                    locationText = `Lat: ${msg.location.latitude}, Lng: ${msg.location.longitude}`;
                } else {
                    locationText = msg.text;
                }

                session.location = locationText;

                // Save to database
                const priority = session.wasteType === 'Hazardous' ? 'High' : session.wasteType === 'Mixed' ? 'Medium' : 'Low';
                const isAuthentic = (session.mlDetectedType !== null && session.mlDetectedType !== "Can't Predict") ? true : null;

                let finalDetectedType = session.mlDetectedType || session.wasteType;  //ml image undenkil aa waste type eduka allengil user  waste type eduka
                if (session.plasticType && finalDetectedType === 'Recyclable') {
                    finalDetectedType += ` - ${session.plasticType}`;  //add to thsi if plastic type undenkil final detected type add cheyyum like recyclable - pet bottle
                }

                db.query(  //execute comaplaints into adtabase
                    `INSERT INTO complaints (user_id, location, waste_type, ai_detected_type, priority, description, image_path, is_authentic) VALUES (NULL, ?, ?, ?, ?, ?, ?, ?)`,
                    [session.location, session.wasteType, finalDetectedType, priority, "Reported via Telegram Bot", session.imageName, isAuthentic],
                    (err, result) => {
                        if (err) {
                            console.error("DB error saving telegram complaint:", err); //insert ne waste comaplints user_id,loaction,wastetype
                            bot.sendMessage(chatId, "Sorry, there was an error saving your report. Please try again later /start.");
                        } else {
                            if (io) {
                                io.emit('refresh_complaints'); // fail to save comaplint
                            }
                            bot.sendMessage(chatId, "Thank you! 🙏 Your report has been submitted successfully and will be visible in the Admin Panel.\n\nType /start to report another issue.");
                        }
                        // Clear session
                        delete sessions[chatId];  //avishyam kazhinja delet akkuka allengil conflict indakum
                    }
                );
                break;

            default:
                delete sessions[chatId];
                bot.sendMessage(chatId, "Session expired or invalid format. Please type /start to begin again.");
        }
    });

    console.log("Telegram bot initialized and polling for messages.");
}

module.exports = initTelegramBot;
//This exports the function so it can be used in another file