<?php
session_start();
if (!isset($_SESSION['username'])) {
    http_response_code(403);
    exit('Forbidden');
}
require_once __DIR__ . '/../Includes/db.php';
?>

<link rel="stylesheet" href="../Assets/css/Booking.css">

<div class="container">
        <div class="title"><h1>BOOKING MANAGEMENT</h1></div>
        <div class="table-container">
            <div class="table-header">
                <button id = "add-booking-btn">+ Add Booking</button>
                <input type ="text" id="search-input" placeholder="Search...">
                <div class="filter-buttons">
                    <select name="gender" id="gender-filter">
                        <option value="all-gender">All Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                    </select>

                    <select name="age" id="age-filter">
                        <option value="all-age">All Age</option>
                        <option value="under-18">Under 18</option>
                        <option value="18-25">18-25</option>
                        <option value="26-35">26-35</option>
                        <option value="36-50">36-50</option>
                        <option value="50-plus">50+</option>
                    </select>
                </div>
            </div>

            <div class="table-content">
                <table>
                    <thead>
                        <tr>
                            <th>No.</th>
                            <th>ID</th>
                            <th>Full Name</th>
                            <th>Age</th>
                            <th>Gender</th>
                            <th>Charge</th>
                            <th>Status</th>
                            <th>Booked At</th>
                            <th>Arresting Officer</th>
                            <th>Bail Amount</th>
                            <th>Last Update</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody id="users-table-body">
                        </tbody>
                </table>
                <div id="pagination-controls" class="pagination">
                    <div class="page-wrapper">
                        <button id="prev-btn">Previous</button>
                        <span id="page-info"></span>
                        <button id="next-btn">Next</button>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- The Booking CRUD Modal (now also for viewing details) -->
    <div id="crud-modal" class="modal">
        <div class="modal-content">
            <span class="close-btn">&times;</span>
            <h2 id="modal-title">Booking Details</h2> <!-- Added ID for dynamic title -->
            <form id="booking-form" enctype="multipart/form-data">
                <input type="hidden" id="booking_id" name="booking_id">
                <input type="hidden" id="inmate_id" name="inmate_id">
                <label for="full_name">Full Name:</label>
                <input type="text" id="full_name" name="full_name" required>
                <label for="age">Age:</label>
                <input type="number" id="age" name="age" required>
                <label for="gender">Gender:</label>
                <select name="gender" id="gender" required>
                    <option value="" disabled selected>Select Gender...</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                </select>
                <label for="charge">Charge:</label>
                <input type="text" id="charge" name="charge" required>
                <label for="status">Status:</label>
                <select name="status" id="status" required>
                    <option value="" disabled selected>Select Status...</option>
                    <option value="In Custody">In Custody</option>
                    <option value="Released">Released</option>
                    <option value="Transferred">Transferred</option>
                </select>
                <label for="booked_at">Booked At:</label>
                <input type="datetime-local" id="booked_at" name="booked_at" required>
                <label for="arresting_officer">Arresting Officer:</label>
                <input type="text" id="arresting_officer" name="arresting_officer" required>
                <label for="bail_amount">Bail Amount ($):</label>
                <input type="number" id="bail_amount" name="bail_amount" step="0.01" required>

                <!-- Section to display existing files -->
                <div id="existing-files-display" style="margin-top: 20px; border-top: 1px solid #eee; padding-top: 15px;">
                    <h3>Existing Uploads:</h3>
                    <div id="existing-mugshots"></div>
                    <div id="existing-fingerprints"></div>
                    <div id="existing-medical-records"></div>
                    <div id="existing-other-files"></div>
                    <div id="existing-evidence-files"></div>
                    <p id="no-existing-files" style="display: none;">No files currently uploaded.</p>
                </div>

                <!-- NEW: Wrapper for all file upload fields (hidden in view-only mode) -->
                <div id="file-upload-section">
                    <!-- File Upload Fields -->
                    <label for="mugshots">Upload New Mugshots (multiple files):</label>
                    <input type="file" id="mugshots" name="mugshots[]" multiple accept="image/*">

                    <label for="fingerprints">Upload New Fingerprints (multiple files):</label>
                    <input type="file" id="fingerprints" name="fingerprints[]" multiple accept="image/*,application/pdf">

                    <label for="medical-records">Upload New Medical Records (multiple files):</label>
                    <input type="file" id="medical-records" name="medical_records[]" multiple accept="image/*,application/pdf">

                    <label for="other-files">Upload New Other Files (multiple files):</label>
                    <input type="file" id="other-files" name="other_files[]" multiple>

                    <label for="evidence-files">Upload New Evidence Files (multiple files):</label>
                    <input type="file" id="evidence-files" name="evidence_files[]" multiple accept="image/*,application/pdf,video/*">
                </div>

                <button type="submit" id="save-btn">Save</button>
            </form>
        </div>
    </div>

    <script src="../Assets/js/Booking.js"></script>