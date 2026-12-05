# Finish live database connection

## What will change
- Switch monthly-fee screenshot uploads and payment records to the connected Firebase database and storage.
- Switch new-admission screenshot uploads and admission records to the same Firebase project.
- Keep student lists and profiles live so database edits appear without refreshing.
- Refresh the student payment state immediately after a successful payment and reset the form safely.

## Verification
- Check that no active student, payment, or admission screen still calls the previous database.
- Test the public pages, student profiles, payment dialog, and admission form in the running site.
- Confirm the project builds without errors.

## Technical details
- Reuse the existing `students` live subscriptions and the `academy` upload/write helpers already added.
- Remove old storage client imports from the payment and admission screens.
- Add live subscription wiring to the student list and profile query caches.
