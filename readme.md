# Penang War Museum Heritage Portal
# Developed by NOR HAZIM HAIKAL BIN NOR HISYAM
# Student ID: CF24033


# Description
A full-stack web application and online ticket reservation portal for the Penang War Museum at Bukit Batu Maung, Pulau Pinang. Built with semantic HTML5, responsive CSS3, Vanilla JavaScript, PHP (PDO), and MySQL, the portal combines historical storytelling and multimedia exhibits with secure visitor authentication and an interactive multi-variable ticket calculator.
eum/index.html in browser.

## Installation & Setup

### Prerequisites
* **XAMPP** (Apache Web Server + MySQL / MariaDB + PHP 8.0 or higher)
* A modern web browser (Chrome, Edge, or Firefox)

### Step 1: Deploy Project Files
1. Download and install **XAMPP**, then open the **XAMPP Control Panel** and start both **Apache** and **MySQL**.
2. Copy the `penang-war-museum` project folder into your XAMPP `htdocs` directory:
   ```text
   C:\xampp\htdocs\penang-war-museum\
   ```
3. Verify that the root folder contains `index.html`, `history.html`, `exhibits.html`, `booking.html`, `login.html`, and `register.html`, along with the `api/`, `assets/`, `css/`, and `js/` folders.

### Step 2: Create the MySQL Database & Tables
1. Open **phpMyAdmin** in your browser at:
   ```text
   http://localhost/phpmyadmin
   ```
2. Click the **SQL** tab at the top, paste the following SQL script, and click **Go**:
   ```sql
   CREATE DATABASE IF NOT EXISTS penang_war_museum
     CHARACTER SET utf8mb4
     COLLATE utf8mb4_general_ci;

   USE penang_war_museum;

   CREATE TABLE users (
     id INT AUTO_INCREMENT PRIMARY KEY,
     full_name VARCHAR(120) NOT NULL,
     email VARCHAR(150) NOT NULL UNIQUE,
     phone VARCHAR(20) NOT NULL,
     nationality ENUM('mykad', 'international') NOT NULL DEFAULT 'mykad',
     password_hash VARCHAR(255) NOT NULL,
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   ) ENGINE=InnoDB;

   CREATE TABLE bookings (
     id INT AUTO_INCREMENT PRIMARY KEY,
     ref_number VARCHAR(20) NOT NULL UNIQUE,
     user_id INT NOT NULL,
     visit_date DATE NOT NULL,
     visitor_type ENUM('mykad', 'international') NOT NULL,
     total_visitors INT NOT NULL,
     grand_total DECIMAL(10, 2) NOT NULL,
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
     CONSTRAINT fk_bookings_user
       FOREIGN KEY (user_id) REFERENCES users(id)
       ON DELETE CASCADE
   ) ENGINE=InnoDB;
   ```
3. Confirm that `penang_war_museum` appears in the left sidebar with both the `users` and `bookings` tables.

### Step 3: Verify Database Connection Settings
1. Open `api/db.php` in Notepad or VS Code and confirm the credentials match your local XAMPP MySQL server:
   ```php
   $host = "127.0.0.1";
   $dbname = "penang_war_museum";
   $username = "root";
   $password = ""; // Default XAMPP password is empty
   ```
2. If your XAMPP MySQL runs on a custom port (such as `3307` instead of `3306`), update `port=3306` in the PDO connection string inside `api/db.php`.

### Step 4: Launch & Test the Portal
1. Open your browser and go to:
   ```text
   http://localhost/penang-war-museum/index.html
   ```
2. Click **Login / Register** (`register.html`) to create a visitor account, sign in on `login.html`, and submit a ticket reservation on `booking.html`.
3. Refresh the `users` and `bookings` tables in **phpMyAdmin** to verify that new accounts and `PWM-XXXXXX` reservations are saved to the database. *(Press `Ctrl + F5` in your browser if styling or script updates do not appear immediately due to cache.)*