-- SQL script to manually create a user in the database
-- Replace 'your_username', 'your_email', 'your_full_name', and 'your_hashed_password' with actual values

-- Example with a pre-hashed password (password: "password123")
INSERT INTO users (username, email, password, full_name) 
VALUES ('qasim123', 'qasim@yopmail.com', '$2b$10$rZr.J.JQtlYFd9d5EJxJGOVGQPrMsZvFeE9Kn5D3B1evJ8H5ZQp9y', 'Quasim ali');

-- Notes:
-- 1. The password hash above is for the plain text password "password123"
-- 2. For security, you should generate your own bcrypt hash for your desired password
-- 3. You can use online tools or command-line utilities to generate bcrypt hashes
-- 4. Make sure the username and email are unique (not already in the database)

-- Alternative: If you want to generate a bcrypt hash in Node.js, you can use:
-- const bcrypt = require('bcrypt');
-- const hash = bcrypt.hashSync('your_password', 10);
-- console.log(hash);
