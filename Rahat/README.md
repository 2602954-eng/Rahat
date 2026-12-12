# Rahat: Disaster Relief Management System

Company website for Rahat, a disaster relief management company (concept project).
Designed and developed by Sufyan Rashad Khokhar, Rameez Yaseen, Shahzadi Wafa and Haleema Zafar, Air University Islamabad.
Plain HTML, CSS and JavaScript. No server or build step.

## Pages
index.html, services.html, portal.html (management portal), impact.html, gallery.html, request.html (public relief request form), about.html (team and contact form)
Scripts: main.js (menu, gallery), auth.js (staff sign-in), portal.js (portal, loaded only after sign-in), request.js (request and contact forms). Styles: style.css.

## Staff sign-in
The Staff portal page asks for an ID and password. Visitors never need to sign in: they use request.html.
- The password is not in the code; auth.js holds only a salted PBKDF2 hash. Failed attempts lock the form for 60 seconds after 5 tries, and a session lasts up to 60 minutes or until the tab is closed or Sign out is pressed.
- To change the ID and password, run `python set_password.py` and paste the printed line over the `var CFG = ...` line at the top of auth.js.
- Important: GitHub Pages is static hosting, so this is a gate in the browser. It keeps casual visitors out but is not real server security. Real protection needs a server (for example a login service with a database).

## How data is saved
- Automatic: every change is saved in the browser (localStorage) and survives a reload. It stays on that browser and device.
- Files: portal > Files & activity. Save/open requests.txt, inventory.txt and a report, or save/open one rahat-data.json.
- Linked file (Chrome/Edge on a computer): "Link a data file" once, then every change is written to that file automatically.
- Requests sent from request.html and messages sent from about.html are stored in the same browser storage and appear in the portal (Requests and Messages tabs).
- GitHub Pages is static hosting, so data is never stored on GitHub. It stays on each visitor's own device or in files they save.

## Publishing on GitHub Pages
1. Create a repository on github.com.
2. Upload all files and the images folder, then Commit.
3. Settings > Pages > Source "Deploy from a branch", Branch main, folder / (root), Save.
4. The site is live at https://YOUR-USERNAME.github.io/REPOSITORY-NAME/

## Photo credits
Aksbykas (Pexels), TheMeditators (Pexels), Jannet Eldhose (Unsplash), Serkan Gönültaş (Pexels), Faruk Tokluoğlu (Pexels), Franklin Peña Gutiérrez (Pexels). Illustrations and sample data are fictional.

## Changing the company name
The name "Rahat" appears in make_site.py and the HTML files; search and replace "Rahat" in all .html files.
