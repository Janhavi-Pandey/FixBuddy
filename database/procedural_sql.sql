
-- ================================================
-- FIXBUDDY - PROCEDURAL SQL IMPLEMENTATION
-- Database: MySQL 8.0
-- ================================================

-- Remove old versions before creating them again

DROP TRIGGER IF EXISTS trg_validate_review;
DROP PROCEDURE IF EXISTS sp_create_booking;
DROP PROCEDURE IF EXISTS sp_update_booking_status;
DROP FUNCTION IF EXISTS fn_get_average_rating;


-- ================================================
-- 1. STORED PROCEDURE: CREATE BOOKING
-- ================================================

DELIMITER $$

CREATE PROCEDURE sp_create_booking(
    IN p_customer_id INT UNSIGNED,
    IN p_service_id INT UNSIGNED,
    IN p_professional_id INT UNSIGNED,
    IN p_service_address TEXT,
    IN p_service_city VARCHAR(100),
    IN p_scheduled_date DATE,
    IN p_scheduled_time TIME,
    IN p_agreed_total_price DECIMAL(10,2)
)
BEGIN

    DECLARE v_count INT DEFAULT 0;

    -- Handle errors
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    -- Check whether customer exists
    SELECT COUNT(*) INTO v_count
    FROM users
    WHERE id = p_customer_id
      AND role = 'customer';

    IF v_count = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Customer does not exist';
    END IF;

    -- Check whether service exists and is active
    SELECT COUNT(*) INTO v_count
    FROM services
    WHERE id = p_service_id
      AND is_active = 1;

    IF v_count = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Service is not available';
    END IF;

    -- Check professional if one is selected
    IF p_professional_id IS NOT NULL THEN

        SELECT COUNT(*) INTO v_count
        FROM professional_profiles
        WHERE id = p_professional_id
          AND primary_service_id = p_service_id
          AND is_available = 1;

        IF v_count = 0 THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Professional is not available for this service';
        END IF;

    END IF;

    -- Check booking details
    IF p_service_address IS NULL
       OR TRIM(p_service_address) = ''
       OR p_service_city IS NULL
       OR TRIM(p_service_city) = ''
       OR p_scheduled_date IS NULL
       OR p_scheduled_time IS NULL
       OR p_agreed_total_price IS NULL
       OR p_agreed_total_price < 0 THEN

        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Invalid booking details';
    END IF;

    -- Insert new booking
    INSERT INTO bookings (
        customer_id,
        service_id,
        assigned_professional_id,
        service_address,
        service_city,
        scheduled_date,
        scheduled_time,
        agreed_total_price,
        status
    )
    VALUES (
        p_customer_id,
        p_service_id,
        p_professional_id,
        p_service_address,
        p_service_city,
        p_scheduled_date,
        p_scheduled_time,
        p_agreed_total_price,
        'pending'
    );

    COMMIT;

    SELECT LAST_INSERT_ID() AS booking_id,
           'Booking created successfully' AS message;

END$$


-- ================================================
-- 2. STORED PROCEDURE: UPDATE BOOKING STATUS
-- ================================================

CREATE PROCEDURE sp_update_booking_status(
    IN p_booking_id BIGINT UNSIGNED,
    IN p_new_status VARCHAR(20)
)
BEGIN

    DECLARE v_current_status VARCHAR(20);
    DECLARE v_count INT DEFAULT 0;

    -- Handle SQL errors
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    -- Check whether booking exists
    SELECT COUNT(*) INTO v_count
    FROM bookings
    WHERE id = p_booking_id;

    IF v_count = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Booking does not exist';
    END IF;

    -- Get current booking status
    SELECT status INTO v_current_status
    FROM bookings
    WHERE id = p_booking_id;

    -- Check whether new status is valid
    IF p_new_status IS NULL
       OR p_new_status NOT IN
       ('accepted', 'in_progress', 'completed', 'cancelled') THEN

        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Invalid booking status';
    END IF;

    -- Check allowed status changes
    IF NOT (
        (v_current_status = 'pending'
         AND p_new_status IN ('accepted', 'cancelled'))

        OR

        (v_current_status = 'accepted'
         AND p_new_status IN ('in_progress', 'cancelled'))

        OR

        (v_current_status = 'in_progress'
         AND p_new_status = 'completed')
    ) THEN

        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'This status change is not allowed';
    END IF;

    -- Update booking
    UPDATE bookings
    SET status = p_new_status
    WHERE id = p_booking_id;

    COMMIT;

    SELECT 'Booking status updated successfully' AS message;

END$$


-- ================================================
-- 3. STORED FUNCTION: AVERAGE PROFESSIONAL RATING
-- ================================================

CREATE FUNCTION fn_get_average_rating(
    p_professional_id INT UNSIGNED
)
RETURNS DECIMAL(3,2)
READS SQL DATA
BEGIN

    DECLARE v_average DECIMAL(3,2);

    -- Calculate average rating
    SELECT IFNULL(AVG(rating), 0)
    INTO v_average
    FROM reviews
    WHERE professional_id = p_professional_id;

    RETURN v_average;

END$$


-- ================================================
-- 4. TRIGGER: VALIDATE CUSTOMER REVIEW
-- ================================================

CREATE TRIGGER trg_validate_review
BEFORE INSERT ON reviews
FOR EACH ROW
BEGIN

    DECLARE v_booking_status VARCHAR(20);

    -- Get booking status
    SELECT status INTO v_booking_status
    FROM bookings
    WHERE id = NEW.booking_id;

    -- Allow review only for completed bookings
    IF v_booking_status IS NULL
       OR v_booking_status <> 'completed' THEN

        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Review allowed only for completed bookings';

    END IF;

END$$

DELIMITER ;


-- ================================================
-- END OF FIXBUDDY PROCEDURAL SQL
-- ================================================
