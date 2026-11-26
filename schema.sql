
-- =============================================
-- EventHive Database Schema
-- PostgreSQL
-- =============================================

-- 1. Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,

    name VARCHAR(255) NOT NULL,

    email VARCHAR(255) NOT NULL UNIQUE,

    password VARCHAR(255) NOT NULL,

    role VARCHAR(20) NOT NULL DEFAULT 'attendee'
        CHECK (role IN ('attendee', 'organizer')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- 2. Events Table
CREATE TABLE events (
    id SERIAL PRIMARY KEY,

    title VARCHAR(255) NOT NULL,

    description TEXT NOT NULL,

    category VARCHAR(100) NOT NULL,

    date TIMESTAMPTZ NOT NULL,

    location TEXT NOT NULL,

    total_seats INTEGER NOT NULL
        CHECK (total_seats > 0),

    available_seats INTEGER NOT NULL,

    price NUMERIC(10, 2) NOT NULL
        CHECK (price >= 0),

    organizer_id INTEGER NOT NULL
        REFERENCES users(id),

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT events_available_seats_check
        CHECK (
            available_seats >= 0
            AND available_seats <= total_seats
        )
);


-- 3. Bookings Table
CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,

    event_id INTEGER NOT NULL
        REFERENCES events(id) ON DELETE CASCADE,

    attendee_id INTEGER NOT NULL
        REFERENCES users(id),

    tickets_booked INTEGER NOT NULL
        CHECK (tickets_booked > 0),

    total_price NUMERIC(10, 2) NOT NULL
        CHECK (total_price >= 0),

    status VARCHAR(20) NOT NULL DEFAULT 'confirmed'
        CHECK (status IN ('confirmed', 'cancelled')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- =============================================
-- Indexes
-- =============================================

CREATE INDEX idx_events_organizer_id
    ON events(organizer_id);

CREATE INDEX idx_events_created_at
    ON events(created_at DESC);

CREATE INDEX idx_bookings_event_id
    ON bookings(event_id);

CREATE INDEX idx_bookings_attendee_id
    ON bookings(attendee_id);

CREATE INDEX idx_bookings_status
    ON bookings(status);
