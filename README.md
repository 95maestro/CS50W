# CareerBoard

**CareerBoard** is a dynamic, Kanban-style web application designed to streamline the job search process. It replaces cumbersome spreadsheets with a visual, interactive dashboard that tracks job applications through their specific lifecycle stages: *To Apply*, *Applied*, *Interviewing*, *Offer*, and *Rejected*. By visualizing this data, the application serves as a personal productivity tool, helping users manage the chaos of modern job hunting.

## Distinctiveness and Complexity

This project satisfies the distinctiveness and complexity requirements of the CS50W Capstone through its architectural design, workflow logic, and front-end interactivity.

**Distinctiveness**
CareerBoard is distinct from the previous course projects because it is fundamentally a **Project Management and Productivity Tool**, whereas previous projects were communication platforms (Network, Mail) or marketplaces (Commerce). While *Network* focused on user-to-user interaction and public broadcasting, CareerBoard focuses on private, authenticated state management. The core entity in this application is not a static post or a product listing, but a state-dependent object (the "Application") that must move through a strictly defined workflow.

Unlike *Commerce*, which is transactional, CareerBoard is lifecycle-driven. The database schema relies on specific status choices that dictate where an item appears visually and what actions can be performed on it. This project departs from the vertical feed structure seen in *Network* and *Commerce*, utilizing a horizontal, column-based layout that required significant custom CSS and mobile-responsive design work to ensure the Kanban board remains usable on smaller devices.

**Complexity**
The complexity of CareerBoard lies in its heavy reliance on JavaScript to create a seamless **Single Page Application (SPA)** experience. The Django backend primarily serves as an API, returning JSON data rather than pre-rendered HTML lists. This required advanced front-end logic to handle:
1.  **Dynamic DOM Manipulation:** The entire board is built asynchronously. JavaScript fetches application data, iterates through it, and renders distinct HTML cards into specific columns based on the status returned by the API.
2.  **State-Dependent UI Logic:** The application features complex conditional rendering. For example, the footer of every application card is generated programmatically. A card in the "To Apply" column renders different action buttons than a card in the "Applied" column. The JavaScript logic ensures that a user cannot "Reject" an application that hasn't been submitted, or "Restart" an application that isn't rejected.
3.  **Asynchronous CRUD Operations:** Users can Create, Read, Update, and Delete applications without a page reload. This involves handling fetch promises, managing CSRF tokens in JavaScript headers, and dynamically updating the DOM to reflect changes immediately.
4.  **Client-Side Validation:** Beyond standard HTML5 attributes, the application implements custom validation logic. It parses URLs to ensure they are valid (auto-correcting "google.com" to "https://google.com") and provides multi-field visual feedback (highlighting all empty fields simultaneously) to improve user experience.

## File Contents

### Main Project Directory (`capstone/`)
* **`urls.py`**: Defines the root URL configurations, routing traffic to the administration site and the `tracker` application.
* **`settings.py`**: Contains the project-level configuration, including the registration of the `tracker` app and the assignment of `AUTH_USER_MODEL` to the custom user model.

### Application Directory (`tracker/`)
* **`models.py`**:
    * `User`: Extends Django's `AbstractUser` to allow for future extensibility of the user profile.
    * `Application`: The primary model for the project. It includes fields for company info, position, URLs, notes, and timestamps. Crucially, it uses a `status` CharField with predefined choices to enforce the Kanban column logic at the database level.
* **`views.py`**:
    * `index`: Renders the single-page template. This view checks authentication but does not pass application data directly; data is fetched via the API.
    * `applications_api`: An API endpoint that handles **GET** requests (serializing all applications for the current user into JSON) and **POST** requests (creating new applications from JSON payloads).
    * `update_application`: An API endpoint handling **PUT** requests (to update status or text details) and **DELETE** requests. It ensures users can only modify their own data.
    * `login_view`, `logout_view`, `register`: Standard views to handle user authentication and session management.
* **`urls.py`**: Defines the application-specific routes, separating the API endpoints (`/api/applications`) from the authentication and index routes.

### Static Files (`tracker/static/tracker/`)
* **`script.js`**: This file contains the bulk of the project's complexity.
    * `loadBoard()`: Clears the current view and fetches fresh data from the API.
    * `createCard()`: A helper function that constructs the HTML structure for a single application card, including badges and formatting.
    * `generateFooterControls()`: Contains the logic to determine which buttons (Next, Back, Reject, Restart) appear on a card based on its current `status` index.
    * `validateForm()` & `validateUrl()`: Custom functions that prevent invalid data submission and sanitize URL inputs before sending them to the backend.
    * Event listeners are attached here for handling modal submissions and button clicks.

### Templates (`tracker/templates/tracker/`)
* **`layout.html`**: The base template. It imports Bootstrap (for the grid system and modals) and the custom `styles.css`. It handles the responsive navigation bar.
* **`index.html`**: The dashboard skeleton. It defines the five empty columns (`div`s with specific IDs) that JavaScript populates. It also contains the HTML structure for the "New Application" and "Edit Application" modals, which are hidden by default.
* **`login.html` & `register.html`**: User-friendly forms for logging in and creating new accounts.

## How to Run

1.  **Install Dependencies:**
    Make sure you have Django installed.
    ```bash
    pip install -r requirements.txt
    ```
    *(Or simply `pip install django` if no requirements file is present)*

2.  **Database Migration:**
    Initialize the database and creates the necessary tables.
    ```bash
    python manage.py makemigrations
    python manage.py migrate
    ```

3.  **Run the Server:**
    Start the development server.
    ```bash
    python manage.py runserver
    ```

4.  **Access the Application:**
    Open your web browser and navigate to `http://127.0.0.1:8000`. You will need to register an account to begin using the board.

## Additional Information
The application is fully **mobile-responsive**. It utilizes Bootstrap's grid system and flexbox properties to ensure that the Kanban columns display side-by-side on large screens but stack vertically on mobile devices, ensuring the "drag-and-drop" conceptual flow remains intuitive even on a touch screen.