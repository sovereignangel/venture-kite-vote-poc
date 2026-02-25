# KiteVote - Proof of Concept

## Overview

KiteVote helps kiteboarding groups simplify complex trip planning by centralizing operator listings and enabling collaborative itinerary planning. This is a proof-of-concept application built with Next.js, Tailwind CSS, and Supabase.

## Features

*   **Landing Page:** A compelling landing page showcasing the value proposition.
*   **Trip Creation:** Users can create trips with a name, start date, and end date.
*   **Itinerary Suggestion:** Users can add itinerary suggestions to a trip.
*   **Collaborative Voting:** Users can upvote itinerary suggestions.
*   **Winning Plan Display:** The suggestion with the most votes is displayed as the winning plan.

## Tech Stack

*   Next.js 14
*   Tailwind CSS
*   Supabase

## Setup Instructions

1.  **Clone the repository:**

    ```bash
    git clone [repository URL]
    cd kite-vote
    ```

2.  **Install dependencies:**

    ```bash
    npm install
    ```

3.  **Configure Supabase:**

    *   Create a new project on Supabase ([https://supabase.com/](https://supabase.com/)).
    *   Create the required tables (`users`, `operators`, `trips`, `suggestions`, `votes`) based on the provided schema.  Make sure row level security is enabled for your tables, and that the correct policies are in place to allow row selection, deletion, creation, and updates.  At a minimum, ensure the user can only create or edit records they own.
    *   Set up authentication in Supabase (e.g., email/password).
    *   Copy the Supabase URL and anon key from your Supabase project settings.
    *   Create a `.env.local` file in the root of the project and add the following:

        ```
        NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL
        NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
        ```

4.  **Run the development server:**

    ```bash
    npm run dev
    ```

    Open [http://localhost:3000](http://localhost:3000) in your browser.

## Vercel Deployment

This project is configured for zero-config deployment to Vercel.

1.  **Create a Vercel account:**

    Sign up at [https://vercel.com/](https://vercel.com/).

2.  **Install the Vercel CLI (optional but recommended):**

    ```bash
    npm install -g vercel
    ```

3.  **Deploy:**

    *   If using the Vercel CLI, run `vercel` in the project directory.
    *   Alternatively, import the project into Vercel from your Git repository.

4.  **Set environment variables:**

    In your Vercel project settings, add the `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` environment variables.

## Notes

*   This is a basic proof-of-concept.  Features like operator details, Mapbox integration, and Stripe integration are not implemented in this version.
*   Authentication is not fully implemented.  This version provides minimal protection. Consider implementing stronger authentication logic for production.
* Error handling is basic. Enhance error handling and user feedback for a production environment.

## Future Enhancements

*   Implement operator details and a filtering mechanism.
*   Integrate Mapbox to visualize trip locations.
*   Implement Stripe for booking deposits and payments.
*   Add user authentication and authorization.
*   Add email invitations for group members.
*   Improve error handling and user feedback.
