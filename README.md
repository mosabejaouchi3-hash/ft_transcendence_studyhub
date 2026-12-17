*This project has been created as part of the 42 curriculum by youmoumn, acchairo, abouhki, mjaouchi, ybahmaz.*


# StudyHub — ft_transcendence

## Description

StudyHub is a collaborative web platform designed to help students study, share knowledge and communicate in a single environment.

The main goal of the project is to make collaborative learning easier by providing students with dedicated study rooms where they can exchange resources, share notes and communicate in real time.

The platform offers the following main features:

- Public study rooms.
- Real-time private and group messaging.
- Shared room reference notes and community notes.
- Personal and shared file management.
- Advanced search, filtering, sorting and pagination.
- Friend requests and social interactions.
- User profiles and study activity tracking.
- Email and password authentication with Google OAuth support.
- User notifications.
- Administration and user moderation tools.

StudyHub brings these features together in a responsive web application, allowing students to organize their resources and collaborate with others.

## Instructions

### Prerequisites

The following tools are required to build and run the project:

| Tool           | Tested version |
| -------------- | -------------- |
| Docker         | 29.6.1         |
| Docker Compose | 5.3.1          |
| GNU Make       | 4.3            |
| OpenSSL        | 3.0.2          |

These are the versions used during development and testing, not necessarily the minimum supported versions.

Node.js, npm and PostgreSQL do not need to be installed locally, as they are provided by the Docker containers.

Make sure ports `8080` and `8443` are available before starting the application.


### Environment Configuration

From the project root, create the environment file:

```bash
cp .env.example .env
```

Configure the following environment variables:

| Variable | Description |
|---|---|
| `POSTGRES_USER` | PostgreSQL username |
| `POSTGRES_PASSWORD` | PostgreSQL password |
| `POSTGRES_DB` | Database name |
| `DATABASE_URL` | PostgreSQL connection URL |
| `JWT_SECRET` | Secret key used to sign JWT tokens |
| `JWT_EXPIRE` | JWT expiration duration |
| `OWNER_EMAIL` | Administrator account email |
| `OWNER_PASSWORD` | Administrator account password |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `GOOGLE_CALLBACK_URL` | Google OAuth callback URL |
| `TRUE_REDIRECT_URL` | Redirect URL after successful authentication |
| `FALSE_REDIRECT_URL` | Redirect URL after failed authentication |
| `CONTACT_EMAIL` | Application support contact email |

The default backend port and internal API URLs provided in `.env.example` can remain unchanged for local deployment.

Use strong credentials and keep the `.env` file private.


#### Required Credentials

The following variables must be configured before starting the application:

- `POSTGRES_PASSWORD`
- `JWT_SECRET`
- `OWNER_EMAIL`
- `OWNER_PASSWORD`

Use strong credentials, generate a secure JWT secret and never commit the `.env` file to the repository.

### Browser Compatibility

StudyHub has been tested on the following browsers:

- Google Chrome
- Brave
- Mozilla Firefox

Cross-browser testing covered authentication, navigation,
file search and filtering, note previews, real-time messaging,
administration and responsive layouts.


### Running the Application

Build and start the project from the root directory:

```bash
make start
```

This command:

- Generates a self-signed SSL certificate if needed.
- Builds and starts the application containers.
- Initializes the database schema.

Once the application is running, open:

https://localhost:8443


## Resources

### Documentation and References
- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev/)
- [NestJS Documentation](https://docs.nestjs.com/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Docker Documentation](https://docs.docker.com/)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [Socket.IO Documentation](https://socket.io/docs/v4/)
- [BlockNote Documentation](https://www.blocknotejs.org/docs)
- [MDN Web Docs](https://developer.mozilla.org/)

### AI Usage

AI tools were used during development for:

- Learning and understanding unfamiliar technologies and programming concepts.
- Understanding frontend and backend architecture and communication.
- Learning database design, relationships and ORM concepts.
- Understanding authentication, authorization and web security concepts.
- Exploring technical approaches and comparing implementation solutions.
- Troubleshooting Docker, Nginx and development environment issues.
- Generating test cases and reviewing application behavior.
- Improving code readability and maintainability.
- Improving user interface design and consistency.
- Improving project documentation and organizing the README file.


## Team Information

| Team Member | Assigned Role | Responsibilities |
|---|---|---|
| `youmoumn` | Product Owner (PO) | Defining the project vision, prioritizing features and ensuring the product meets its objectives. |
| `acchairo` | Technical Lead / Architect | Guiding technical decisions, defining the application architecture and ensuring technical consistency. |
| `abouhki` | Project Manager (PM) / Scrum Master | Coordinating team activities, organizing tasks, tracking progress and managing project deadlines. |
| `mjaouchi` | Developer | Implementing assigned features, testing and contributing to application development. |
| `ybahmaz` | Developer | Implementing assigned features, testing and contributing to application development. |

All team members actively contributed to the development of the application alongside their assigned roles.


## Project Management

### Team Organization

The project was divided into different areas of responsibility, with each team member responsible for implementing and testing their assigned features.

We organized regular meetings both online through Discord and in person at the 1337 cluster, including during E3 events, to discuss progress, technical decisions and challenges.

### Task Management

Discord was our main project management tool. Whenever a team member started a task, they shared its description and expected deadline in a dedicated channel.

This approach helped us track progress, encourage accountability, motivate each other and respect deadlines.

### Communication

We organized our Discord server into dedicated channels for:

- Task assignments and deadlines.
- Bug reports and technical discussions.
- Feature announcements and updates to the main branch.
- General project discussions and team coordination.

### Version Control

We used Git and GitHub to manage the source code and collaborate on development.

At the beginning of the project, we established a common reference for writing commit messages based on Conventional Commits. This helped us maintain a more consistent and readable Git history.

## Technical Stack

### Frontend

| Technology   | Version | Purpose and justification                                                              |
| ------------ | ------- | -------------------------------------------------------------------------------------- |
| Next.js      | 16      | Provides structured routing, server-side rendering and server-side data fetching.      |
| React        | 19      | Allows us to build reusable and interactive UI components.                             |
| TypeScript   | 5       | Provides static typing, reduces programming errors and improves maintainability.       |
| Tailwind CSS | 4       | Simplifies responsive styling and maintains visual consistency across the application. |

### Backend

| Technology        | Version | Purpose and justification                                                                     |
| ----------------- | ------- | --------------------------------------------------------------------------------------------- |
| NestJS            | 12      | Chosen for its modular architecture, dependency injection and separation of responsibilities. |
| TypeScript        | 6       | Provides type safety and improves backend code maintainability.                               |
| Swagger / OpenAPI | 12      | Provides interactive API documentation and simplifies endpoint testing.                       |

### Database

- **PostgreSQL 16:** Chosen for its reliability, relational structure, transaction support and data integrity. It fits our application because users, rooms, messages, files and notes have multiple relationships.
- **Prisma 7:** Chosen for its type-safe database queries, declarative schema and simplified management of database relationships.

### Authentication and Security

| Technology   | Purpose                                                         |
| ------------ | --------------------------------------------------------------- |
| JWT          | Token-based user authentication.                                |
| Argon2       | Secure password hashing.                                        |
| Google OAuth | Authentication through Google accounts.                         |
| HTTPS        | Encrypted communication between the client and the application. |

### Other Significant Libraries

| Library | Purpose |
|---|---|
| Socket.IO | Real-time communication and messaging. |
| BlockNote | Rich-text editing for room and community notes. |
| Recharts | Visualization of study activity and statistics. |
| Zod | Frontend input validation. |
| Sonner | Toast notifications and user feedback. |
| file-type | File format detection. |
| date-fns | Date formatting and manipulation. |
| shadcn/ui and Base UI | Reusable and customizable interface components. |
| Mantine | UI components and BlockNote integration. |
| Lucide React and React Icons | Interface icons. |

### Infrastructure

| Technology | Purpose and justification |
|---|---|
| Docker | Provides isolated and consistent execution environments. |
| Docker Compose | Coordinates application services, networking, startup dependencies and persistent volumes. |
| Nginx | Provides a single entry point, HTTPS termination and HTTP and WebSocket forwarding. |
| OpenSSL | Generates self-signed certificates for local HTTPS deployment. |
| GNU Make | Simplifies build, execution and development commands. |

## Database Schema

StudyHub uses PostgreSQL with Prisma to manage its relational database.

The following entity relationship diagram illustrates the database
models, fields, data types, constraints and relationships.

![StudyHub Database Schema](./docs/studyhub-erd.svg)


## Features List

| Feature | Description | Contributors |
|---|---|---|
| Authentication | User registration, login, logout and JWT-based authentication. | `acchairo` |
| Google OAuth | Authentication using Google accounts. | `acchairo` |
| User Profiles | Personal and public user profiles displaying user information. | `acchairo` |
| Account Settings | Updating personal information, passwords and account settings. | `ybahmaz`, `acchairo` |
| Profile Pictures | Uploading, displaying, replacing and resetting user avatars. | `abouhki`, `ybahmaz` |
| Friend Requests | Sending, accepting and rejecting friend requests. | `ybahmaz` |
| Friends Management | Viewing friends, searching for users and managing friendships. | `ybahmaz` |
| User Presence | Displaying users' online and offline status | `mjaouchi`, `ybahmaz`, `acchairo` |
| Private Messaging | Real-time direct conversations between users. | `mjaouchi` |
| Room Messaging | Real-time group conversations within study rooms. | `mjaouchi` |
| Chat Notifications | Unread message indicators and real-time message notifications. | `mjaouchi` |
| Study Rooms | Creating, updating and deleting public study rooms. | `youmoumn` |
| Room Membership | Joining and leaving rooms, managing ownership and viewing members. | `youmoumn`, `acchairo` |
| Room Discovery | Searching for rooms, viewing suggestions and filtering joined or owned rooms. | `ybahmaz`, `youmoumn` |
| Room Reference Notes | Shared rich-text reference notes within study rooms. | `acchairo` |
| Note Contributions | Submitting proposed changes to reference notes and reviewing them as a room owner. | `acchairo` |
| Community Notes | Publishing, viewing, searching, editing and deleting individual notes within study rooms. | `acchairo`, `abouhki` |
| Personal File Management | Uploading, organizing, updating and deleting personal files. | `abouhki` |
| File Categories | Creating and managing categories to organize personal resources. | `abouhki` |
| Room File Management | Uploading and sharing files with study room members. | `abouhki` |
| File Preview and Download | Previewing supported files and downloading authorized resources. | `abouhki` |
| Advanced Search | Searching, filtering, sorting and paginating personal files. | `abouhki` |
| Dashboard | Displaying personal statistics, study activity and resource information. | `youmoumn`, `ybahmaz` |
| Study Time Tracking | Tracking study duration and displaying weekly statistics. | `ybahmaz`, `mjaouchi`, `youmoumn` |
| Activity Logs | Recording and displaying recent user activities. | `ybahmaz`, `youmoumn`, `abouhki` |
| User Feedback | Providing success notifications, error messages and action feedback. | All team members |
| Administration | Managing users, administrator roles, account restrictions and moderation. | `acchairo` |
| Application Deployment | Containerized deployment, database initialization, persistent storage and HTTPS configuration. | `abouhki` |
| Landing and Support Pages | Presenting the platform and providing support information. | `acchairo` |


## Modules

### Major Modules

| Module                                      | Implementation and justification                                                                                                               | Contributors                      | Points |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | -----: |
| Standard user management and authentication | User registration, JWT authentication, personal profiles, account settings and avatar management provide each student with a personal account. | `acchairo`, `abouhki`, `ybahmaz`  |      2 |
| User interaction                            | Direct messaging, user profiles and friendship management allow students to connect and collaborate.                                           | `acchairo`, `mjaouchi`, `ybahmaz` |      2 |
| Real-time features                          | WebSockets through Socket.IO provide real-time messaging, user presence and message notifications without requiring page refreshes.            | `mjaouchi`                        |      2 |
| Advanced permissions                        | Role-based access control with USER, ADMIN and OWNER roles provides different levels of access and administrative capabilities.                | `acchairo`                        |      2 |
| **Subtotal**                                |                                                                                                                                                |                                   |  **8** |

### Minor Modules

| Module                     | Implementation and justification                                                                                                  | Contributors                      | Points |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | -----: |
| Frontend framework         | Next.js and React provide structured routing, reusable components and interactive user interfaces.                                | All members                       |      1 |
| Backend framework          | NestJS provides a modular architecture, dependency injection and structured API development.                                      | All members                       |      1 |
| Database ORM               | Prisma provides type-safe database operations and management of relational models.                                                | All members                       |      1 |
| Server-side rendering      | Next.js renders pages and fetches data on the server, allowing initial page content to be delivered as HTML.                      | All members                       |      1 |
| Custom-made design system  | Reusable components, consistent typography, icons and a common color palette provide a unified interface.                         | All members                       |      1 |
| Notification system        | Action feedback and real-time notifications inform users about application events and operation results.                          | All members                       |      1 |
| Advanced search            | Advanced filename search with category, file type filters, sorting by upload date and file size, and server-side pagination.                      | `abouhki`                         |      1 |
| Remote authentication      | Google OAuth 2.0 provides an alternative authentication method through Google accounts.                                           | `acchairo`                        |      1 |
| File upload and management | Personal and room file management with type and size validation, access control, upload progress, preview, download and deletion. | `abouhki`                         |      1 |
| Activity analytics         | Dashboard statistics, activity logs and weekly study time tracking help students monitor their activity.                          | `youmoumn`, `ybahmaz`, `mjaouchi` |      1 |
| Additional browser support | Cross-browser compatibility testing to provide a consistent experience across supported browsers.                                 | All members                       |      1 |
| **Subtotal**               |                                                                                                                                   |                                   | **11** |

### Point Calculation

| Classification | Number of modules | Points per module |  Total |
| -------------- | ----------------: | ----------------: | -----: |
| Major          |                 4 |                 2 |      8 |
| Minor          |                11 |                 1 |     11 |
| **Total**      |            **15** |                   | **19** |

- Required points: **14**
- Total selected module points: **19**
- Potential bonus points: **5**

Final module validation is subject to evaluation.

## Individual Contributions


### `youmoumn` — Developer & Product Owner / Rooms, Dashboard & Community Notes

#### Contributions

**Public Study Rooms**
- Designed and implemented the Public Study Rooms module using React, Next.js, Tailwind CSS and shadcn/ui.
- Implemented room creation, browsing, joining and leaving through REST API integration.
- Enforced a maximum capacity of 25 members per study room.
- Implemented room owner controls for updating room information and deleting rooms.
- Developed dynamic participant lists, capacity indicators and role-based controls for room owners and members.

**Dashboard & Community Notes**
- Developed the main dashboard interface, providing access to study rooms, user statistics and platform navigation.
- Implemented creation, editing and deletion workflows for Community Notes, allowing users to share and manage study resources.
- Built reusable and responsive UI components to maintain a consistent experience across desktop and mobile devices.

**Product Ownership & Project Vision**
- Defined the initial project concept and overall vision for StudyHub.
- Collaborated with team members to align feature development and ensure consistency between the different modules.

#### Technical Challenges and Solutions

| Challenge | Solution |
| :--- | :--- |
| Concurrent room join requests | Implemented backend capacity enforcement, frontend error handling and automatic UI refresh to prevent rooms from exceeding their maximum capacity. |
| Preventing rooms from being left without an owner | Implemented ownership and departure rules in both the frontend and backend, requiring the last remaining owner to delete the room instead of leaving it. |
| Keeping room information synchronized | Implemented API data revalidation after join, leave, update and delete operations to keep participant lists, member counts and owner controls up to date. |
| Maintaining UI consistency | Developed reusable components using shadcn/ui and Tailwind CSS, with consistent validation and error handling across forms and dialogs. |

### acchairo — Technical Lead / Architect

#### Contributions

**Application Architecture**

- Selected the project's technical stack.
- Defined the overall frontend and backend architecture.
- Established a consistent structure for communication between the frontend and backend.
- Defined the application layout and common architectural conventions.

**Authentication**

- Implemented email and password authentication.
- Implemented Google OAuth 2.0 authentication.

**Authorization and Permissions**

- Designed and implemented the application's role-based permission system.
- Defined how user roles and permissions are stored and verified.
- Integrated permission checks into backend requests.
- Made permission information available to the frontend to support role-based interfaces and actions.

**API Communication**

- Designed a consistent, typed API response structure.
- Implemented centralized backend response formatting.
- Established common conventions for handling successful responses and errors across the application.

**Notes Editor**

- Integrated and configured the rich-text notes editor.

#### Technical Challenges and Solutions

| Challenge | Solution |
|---|---|
| Establishing a consistent application architecture. | Selected the technical stack and defined common structures for frontend and backend development. |
| Maintaining predictable API responses. | Defined a typed response structure containing a status field, a data object for successful operations and an error object for failed operations. |
| Handling backend responses consistently. | Implemented centralized response formatting so the frontend could process successful and failed requests consistently. |
| Coordinating authorization between frontend and backend. | Designed a shared permission structure with backend authorization checks and permission information available to frontend components. |

### abouhki — Project Manager / Resources and Infrastructure Developer

#### Contributions

**Infrastructure and Deployment**

- Configured Docker and Docker Compose for development and production environments.
- Configured Nginx as a reverse proxy with HTTPS and WebSocket support.
- Automated SSL certificate generation and database schema initialization.
- Configured persistent volumes for the database, uploaded files and user avatars.
- Created Makefile commands to simplify application deployment and development.
- Managed environment configuration and service startup dependencies.

**File Management**

- Implemented the frontend and backend of personal and room file management.
- Developed file upload, preview, download, update and deletion functionality.
- Implemented file category management.
- Created reusable file upload components with progress indicators.
- Implemented client-side and server-side file validation.
- Implemented file access control and individual file size restrictions.

**Advanced Search**

- Implemented server-side filename search.
- Developed category and file type filters.
- Implemented sorting by upload date and file size.
- Implemented server-side pagination.
- Developed and integrated the frontend search interface.

**Community Notes**

- Developed the Community Notes listing interface.
- Implemented the frontend for search, personal note filtering and pagination.
- Integrated the frontend with the existing backend API.
- Implemented read-only note viewing.
- Contributed to input validation and interface consistency.

**User Avatar Management**

- Implemented backend functionality for uploading, replacing and resetting user avatars.
- Implemented avatar file cleanup during account deletion.

**Project Management and Testing**

- Coordinated task distribution, deadlines and team progress.
- Contributed to Git workflow organization and repository maintenance.
- Performed functional testing, investigated bugs and reviewed security-related issues.
- Contributed to project documentation.

#### Technical Challenges and Solutions

| Challenge                                                          | Solution                                                                                                                                      |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Managing multiple application services.                            | Used Docker Compose to coordinate containers, internal networking, environment variables and startup dependencies.                            |
| Preserving data across container recreation.                       | Used Docker named volumes for the database, uploaded files and avatars.                                                                      |
| Configuring secure communication.                                  | Configured Nginx with HTTPS termination and WebSocket forwarding.                                                                             |
| Preventing unauthorized file access.                               | Implemented backend authorization checks based on file ownership, room membership and room ownership.                                         |
| Handling invalid file uploads.                                     | Combined frontend validation with backend checks for file size, type and format.                                                              |
| Combining multiple search criteria.                                | Built dynamic Prisma queries combining search, filters, sorting and pagination.                                                               |
| Maintaining consistency between database records and stored files. | Implemented file cleanup operations when resources, rooms or accounts are deleted.                                                            |
| Integrating Community Notes without affecting existing room notes. | Separated both note interfaces using dedicated tabs and API integration while preserving the existing reference note workflow.                |
| Maintaining a consistent development workflow across the team.     | Used dedicated Git branches, commit conventions, task deadlines and regular team communication.                                               |


### ybahmaz — Developer / Social Features and Activity Analytics

#### Contributions

**Friends System**

- Implemented sending, accepting and rejecting friend requests.
- Implemented friendship removal and friend lists.
- Developed user search, friend suggestions and pagination.
- Contributed to displaying friends' online and offline status.

**Notification System**

- Implemented reusable toast notifications for application actions.
- Developed success and error feedback for operations such as friend requests and room creation.

**Activity Tracking and Dashboard**

- Implemented user activity logging and recent activity visualization.
- Developed dashboard statistics for study time, friendships, created rooms and uploaded files.
- Implemented session duration calculation and daily and weekly study time tracking.

**Room Discovery**

- Implemented room search, suggestions and pagination.
- Developed separate views for created and joined rooms.

#### Technical Challenges and Solutions

| Challenge | Solution |
|---|---|
| Preventing duplicate friend requests. | Improved backend validation and introduced database uniqueness constraints. |
| Calculating study time accurately. | Handled sessions spanning multiple days and weekly boundaries, using seconds for more precise calculations. |
| Managing multiple browser tabs. | Handled overlapping sessions to avoid counting the same study time multiple times. |
| Maintaining notification consistency. | Ensured success notifications are displayed only after successful operations. |
| Handling search and pagination. | Managed invalid page numbers, empty results and pagination changes when search criteria are updated. |

### mjaouchi — Developer / Chat and Real-Time Communication

#### Contributions

**Messaging System**

- Designed and implemented private and room messaging across the frontend and backend.
- Integrated Socket.IO for real-time message delivery.
- Implemented persistent message history with cursor-based pagination.
- Developed unread message tracking and chat notifications.

**Real-Time Connection Management**

- Implemented online and offline user presence.
- Managed multiple socket connections belonging to the same user.
- Implemented connection, disconnection and reconnection handling.

**Security and Data Management**

- Integrated authentication and authorization into the chat system.
- Implemented access control for private and room conversations.
- Designed database relationships for conversations, participants and messages.
- Used database transactions to maintain consistency during messaging operations.

**Frontend Interface**

- Developed a responsive chat interface.
- Created reusable components for conversations, messages and user interactions.

#### Technical Challenges and Solutions

| Challenge | Solution |
|---|---|
| Managing multiple connections per user. | Implemented socket connection management to support multiple active sessions. |
| Maintaining database consistency. | Used database transactions to coordinate related operations and handle concurrent requests. |
| Handling connection interruptions. | Implemented reconnection handling and message history recovery. |
| Securing real-time communication. | Integrated authentication and conversation-level authorization checks. |
| Managing message history efficiently. | Implemented cursor-based pagination to retrieve messages incrementally. |
| Tracking unread messages. | Implemented persistent read-state management and notification updates across the chat interface. |
