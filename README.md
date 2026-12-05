# GreenX --- Smart Waste Complaint Tracking & Response System

```{=html}
<p align="center">
```
`<strong>`{=html}AI-assisted civic waste reporting, complaint tracking,
and response management`</strong>`{=html}
```{=html}
</p>
```
```{=html}
<p align="center">
```
A web and Telegram-based platform that helps citizens report waste
issues and helps municipal administrators review, prioritize, assign,
and track complaints.
```{=html}
</p>
```

------------------------------------------------------------------------

## Overview

GreenX is a smart waste complaint management platform designed to make
civic waste reporting more accessible and municipal response workflows
more transparent.

Citizens can submit waste complaints through the web application or a
Telegram bot. A report can include a waste image, location information,
waste type, and description. An AI/ML service analyses submitted images
to support waste classification and complaint verification.
Administrators can review reports, manage priorities, assign complaints,
and update their status through an administrative dashboard.

The project brings together citizen participation, image-based machine
learning, location-aware reporting, complaint administration, and status
notifications in one workflow.

## Key Features

-   **Multi-channel reporting:** Submit complaints through the web
    interface or Telegram bot.
-   **Image-based reporting:** Attach a photograph to help document the
    reported waste.
-   **Location-aware complaints:** Include location information so the
    reported site can be identified.
-   **AI-assisted waste classification:** Use a CNN-based image
    classification service built with TensorFlow/Keras and MobileNetV2
    transfer learning.
-   **Complaint verification:** Combine model predictions with
    administrator review; uncertain predictions can be reviewed
    manually.
-   **Priority-based handling:** Organize complaints into High, Medium,
    and Low priority levels.
-   **Administrator dashboard:** View, filter, assign, and update
    complaints.
-   **Complaint status tracking:** Follow a complaint through the
    response and resolution process.
-   **Telegram notifications:** Support communication through the
    Telegram bot integration.
-   **Analytics and transparency:** Present complaint counts, status
    trends, priority breakdowns, and area-wise information where
    available.
-   **Installable web experience:** The interface includes a Progressive
    Web App installation experience.

## How It Works

1.  **Report:** A citizen submits a waste complaint using the web
    application or Telegram bot.
2.  **Provide evidence:** The citizen supplies an image, location
    information, waste type, and description as supported by the
    reporting interface.
3.  **Classify:** The Python ML service analyses the image and returns a
    predicted waste category.
4.  **Review and prioritize:** The application uses the AI result as an
    aid to complaint verification and priority handling. Administrators
    can review reports and update their handling.
5.  **Assign:** An administrator reviews and assigns the complaint to
    the appropriate response team.
6.  **Resolve:** The complaint status is updated as the issue is
    handled.
7.  **Track:** Citizens and administrators can follow progress through
    the available application interfaces and notifications.

## System Architecture

The project presentation describes the following logical layers:

  -----------------------------------------------------------------------
  Layer                               Responsibility
  ----------------------------------- -----------------------------------
  Citizen interface                   Web application, Telegram bot, and
                                      complaint submission

  Application layer                   Node.js application, JWT
                                      authentication, role access, and
                                      image handling

  AI/ML layer                         Waste image classification, waste
                                      detection/verification, and
                                      priority support

  Data layer                          MySQL storage for users,
                                      complaints, and status logs

  Admin management                    Complaint review, priority
                                      filtering, assignment, and status
                                      updates

  Notification layer                  Telegram updates and citizen
                                      complaint tracking
  -----------------------------------------------------------------------

### Architecture at a glance

``` text
Citizens
   |
   +--------------------+
   |                    |
 Web Application   Telegram Bot
   |                    |
   +---------+----------+
             |
       Node.js / Express
       Authentication
       Role-based access
       Image handling
             |
      +------+------+
      |             |
   MySQL DB      Python / Flask
 Users           ML Service
 Complaints      TensorFlow / Keras
 Status logs     MobileNetV2 CNN
      |             |
      +------+------+
             |
      Admin Dashboard
      Review / Assign
      Priority / Status
             |
      Telegram Updates
      Complaint Tracking
```

## Technology Stack

The following stack is identified in the project presentation and
supplied project screenshots.

  Area             Technologies
  ---------------- --------------------------------------------------
  Frontend         HTML, CSS, Vanilla JavaScript
  Backend          Node.js, Express 5 (CommonJS)
  Database         MySQL, `mysql2`
  Authentication   JSON Web Tokens (`jsonwebtoken`), `bcrypt`
  ML service       Python 3, Flask
  Deep learning    TensorFlow, Keras, MobileNetV2 transfer learning
  Messaging        Telegram Bot API
  Web app          Progressive Web App (PWA) features

## Repository Structure

The screenshots supplied for the project show a structure broadly
similar to the following. Adjust this tree if your local source
directory differs.

``` text
GreenX/
├── config/
├── controllers/
├── ml_service/
│   ├── DATASET/
│   ├── DATASET_PLASTIC/
│   ├── app.py
│   ├── CNN.h5
│   ├── CNN_Plastic.h5
│   ├── requirements.txt
│   └── ...
├── models/
├── public/
│   ├── css/
│   ├── images/
│   ├── js/
│   ├── admin.html
│   ├── complaint.html
│   ├── dashboard.html
│   ├── index.html
│   ├── login.html
│   ├── map.html
│   ├── profile.html
│   ├── register.html
│   └── submit.html
├── routes/
├── services/
├── Web-Interface/
├── .env.example
├── .gitignore
├── database_migration.sql
├── middleware.js
├── package.json
├── README.md
├── server.js
└── telegramBot.js
```

> **Note:** `node_modules/`, Python virtual environments, private
> datasets, model binaries, and secret configuration files should not be
> committed unless there is a clear reason and the files are safe and
> appropriately licensed to publish. Large model files may be better
> distributed through Git LFS or a release asset.

## Getting Started

The screenshots and presentation identify the technology stack, but do
not provide every exact environment variable, database schema detail, or
startup command. The steps below are a setup template: confirm the names
and scripts in your local `package.json`, configuration files, and ML
service before running them.

### Prerequisites

-   Git
-   Node.js and npm
-   MySQL
-   Python 3
-   A Telegram bot token if you intend to run the Telegram integration

### 1. Clone the repository

``` bash
git clone https://github.com/YOUR-USERNAME/GreenX-Smart-Waste-Management.git
cd GreenX-Smart-Waste-Management
```

### 2. Install Node.js dependencies

``` bash
npm install
```

### 3. Configure environment variables

Create a local `.env` file using the variable names required by your
application. Use `.env.example` as a template and fill in your own
values.

Typical configuration categories may include:

-   Database host, port, name, username, and password
-   JWT secret
-   Application port
-   Telegram bot token
-   ML service URL

The exact variable names must match the source code. Never commit `.env`
or publish API keys, passwords, bot tokens, or JWT secrets.

### 4. Configure the MySQL database

1.  Start your MySQL server.
2.  Create the database expected by the application.
3.  Review and run `database_migration.sql` if it contains the required
    schema and migrations.
4.  Confirm that the database credentials in `.env` match your local
    MySQL configuration.

### 5. Set up the Python ML service

``` bash
cd ml_service
python -m venv venv
```

Activate the environment:

**Windows PowerShell**

``` powershell
.\venv\Scripts\Activate.ps1
```

**macOS / Linux**

``` bash
source venv/bin/activate
```

Install the ML dependencies:

``` bash
pip install -r requirements.txt
```

Start the Flask service using the entry point and command defined in
`ml_service/app.py`. For example, if the file exposes a Flask
application and supports direct execution:

``` bash
python app.py
```

Return to the project root in a separate terminal before starting the
Node.js application.

### 6. Start the Node.js application

Check the `scripts` section of `package.json` for the correct command.
Common examples are:

``` bash
npm start
```

or, if no start script is defined:

``` bash
node server.js
```

Do not assume both commands are configured; use the command supported by
your project.

### 7. Open the application

Open the local URL and port configured by your application. Verify
registration/login, complaint submission, image upload, ML
classification, admin review, status updates, and Telegram notifications
individually.

## Screenshots

Add the project screenshots to `docs/images/` and update the filenames
below to match the files in your repository.

  Interface                 Screenshot
  ------------------------- -----------------------------------
  Home page                 `docs/images/home.png`
  Registration              `docs/images/register.png`
  Login                     `docs/images/login.png`
  Analytics                 `docs/images/analytics.png`
  Admin complaint tracker   `docs/images/admin-dashboard.png`
  Telegram reporting flow   `docs/images/telegram-report.png`

Example Markdown image:

``` markdown
![GreenX home page](docs/images/home.png)
```

## Project Status

The project presentation reports the following work as completed:

-   User registration and login using JWT
-   Citizen/admin role-based access
-   Complaint submission API with image upload
-   MySQL database integration
-   User dashboard
-   Admin dashboard with filtering and status updates
-   Flask ML service structure
-   Waste image classification model integration
-   AI-assisted complaint verification pipeline
-   Model deployment and system testing

The presentation does not provide independently measured GreenX model
accuracy or production deployment metrics. Those should be added only
when supported by evaluation results.

## Limitations and Future Improvements

Potential next steps for the project include:

-   Publish measured model evaluation results, including per-class
    precision, recall, and confusion matrix.
-   Improve handling of overlapping waste, poor lighting, and
    low-quality images.
-   Add model confidence thresholds and a clearly documented
    manual-review workflow.
-   Document the exact priority-scoring rules and validate them with
    municipal users.
-   Add automated tests for authentication, reporting, image processing,
    and complaint status transitions.
-   Improve deployment documentation, monitoring, backups, and API
    security.
-   Add accessibility and localization improvements for a wider citizen
    audience.

These are suggested future improvements, not claims that the features
are already implemented.

## Security

-   Keep `.env`, credentials, bot tokens, and private keys out of
    version control.
-   Use `.env.example` with placeholder values only.
-   Do not commit personal information from real citizen complaints.
-   Review uploaded images and datasets for privacy and licensing before
    publication.
-   Restrict administrative endpoints using server-side role checks.
-   Use secure deployment settings for JWTs, cookies, file uploads, and
    database access.

## Contributing

Contributions, bug reports, and suggestions are welcome.

1.  Fork the repository.
2.  Create a feature branch: `git checkout -b feature/your-feature`.
3.  Commit your changes with a clear message.
4.  Push the branch to your fork.
5.  Open a Pull Request describing the change and how it was tested.

## Team

**Project:** GreenX --- Smart Waste Complaint Tracking & Response System

**Project Guide:** Mr. Harikrishnan G.R., Assistant Professor,
Department of Computer Science and Engineering, MES College of
Engineering, Kuttippuram.

**Project Team:** - Jibin M.V. --- 22 - Hamad M. Saleem --- 16 -
Adithyan P.S. --- 03 - Anirudh A. --- 07

## References

The project presentation lists the following related research:

1.  A. Rahmatulloh, I. Darmawan, and A. P. Aldya, "WasteInNet: Deep
    Learning Model for Real-time Identification of Various Types of
    Waste," *Cleaner Waste Systems*, vol. 10, 2024.
    https://doi.org/10.1016/j.clwas.2024.100198
2.  M. Nguyen et al., "A Real-Time Application for Waste Detection and
    Classification," *International Journal of Advanced Research in
    Computer and Communication Engineering*.
    https://ijarcce.com/papers/a-real-time-application-for-waste-detection-and-classification/
3.  M. H. Dipo et al., "Real-Time Waste Detection and Classification
    Using YOLOv12-Based Deep Learning Model," *Digital Journal*, 2025.
    https://doi.org/10.3390/digital5020019

------------------------------------------------------------------------

```{=html}
<p align="center">
```
`<strong>`{=html}GreenX --- Technology, AI, and citizen participation
for cleaner communities.`</strong>`{=html}
```{=html}
</p>
```
