Write a small vulnerable web application with typescript + express.js + node.js + sqlite with CTF style flag solutions. The web application is a simple blog entry site. Users can post blogs and read them via a UUID.

Routes:
- GET `/`: Homepage
- GET `/posts/<easy|harder|hard>/<uuid>`: Gets a post based on UUID.
- POST `/posts/easy/create`: A create new post entry route with no filters at all, allowing direct XSS injection.
- POST `/posts/harder/create`: A create new post entry route with a weak filter that should be bypassable with simple tricks.
- POST `/posts/hard/create`: A create new post entry route that is vulnerable to DOM cluttering.
- GET/POST `/visit`: A standard CTF XSS bot. Use Turnstile to protect the visit action.

Requirements:
- Build a UI that allows the user to interact with the routes.
- Solving easy, harder and hard should each yield a different flag.
- The app should be built as a Docker container, serves the HTTP server at port 80 when run.
- Write a solve script for each of the three challenges. The solve script should be able to bypass CAPTCHA to avoid user interaction.
