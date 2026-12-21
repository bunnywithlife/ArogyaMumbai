<?php
session_start();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="Find and book hospital appointments, check doctor availability, and explore healthcare schemes.">
    <title>Find Your Slots</title>
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
    <header class="site-header">
        <div class="container nav-wrap">
            <a class="brand" href="index.php" aria-label="Find Your Slots home">
                <span class="brand-mark" aria-hidden="true">
                    <svg viewBox="0 0 32 32"><path d="M13 5h6v8h8v6h-8v8h-6v-8H5v-6h8V5Z"/></svg>
                </span>
                <span>Find Your Slots</span>
            </a>

            <button class="menu-toggle" type="button" aria-label="Open navigation" aria-expanded="false">
                <span></span><span></span><span></span>
            </button>

            <nav class="main-nav" aria-label="Main navigation">
                <a class="active" href="index.php">Home</a>
                <a href="#appointments">Appointments</a>
                <a href="#doctors">Doctors</a>
                <a href="#schemes">Schemes</a>
                <a href="#about">About</a>
            </nav>

            <div class="nav-actions">
                <a class="text-link" href="login.php">Log in</a>
                <a class="button button-small" href="register.php">Create account</a>
            </div>
        </div>
    </header>

    <main>
        <section class="hero" id="appointments">
            <div class="container hero-grid">
                <div class="hero-copy">
                    <p class="eyebrow">Hospital appointment portal</p>
                    <h1>Get the care you need, when you need it.</h1>
                    <p class="hero-text">Search doctors and departments, view available appointment slots, and book in a few simple steps.</p>

                    <form class="appointment-search" action="patient/appointment.php" method="get">
                        <label class="search-field">
                            <span>Department or doctor</span>
                            <input type="text" name="search" placeholder="Search cardiology, Dr. Sharma...">
                        </label>
                        <label class="search-field">
                            <span>Preferred date</span>
                            <input type="date" name="date">
                        </label>
                        <button class="search-button" type="submit">Check availability</button>
                    </form>

                    <div class="trust-row" aria-label="Portal benefits">
                        <span><b>24/7</b> Online booking</span>
                        <span><b>Verified</b> Doctors</span>
                        <span><b>Secure</b> Patient details</span>
                    </div>
                </div>

                <aside class="availability-card" aria-label="Next available appointments">
                    <div class="card-heading">
                        <div>
                            <p>Available today</p>
                            <h2>Next appointments</h2>
                        </div>
                        <span class="live-status"><i></i> Live</span>
                    </div>

                    <article class="doctor-row">
                        <div class="doctor-avatar">AS</div>
                        <div class="doctor-details">
                            <h3>Dr. Anika Sharma</h3>
                            <p>General Medicine</p>
                        </div>
                        <time datetime="11:30">11:30 AM</time>
                    </article>

                    <article class="doctor-row">
                        <div class="doctor-avatar">RM</div>
                        <div class="doctor-details">
                            <h3>Dr. Rahul Mehta</h3>
                            <p>Cardiology</p>
                        </div>
                        <time datetime="12:15">12:15 PM</time>
                    </article>

                    <article class="doctor-row">
                        <div class="doctor-avatar">KP</div>
                        <div class="doctor-details">
                            <h3>Dr. Kavya Patel</h3>
                            <p>Orthopaedics</p>
                        </div>
                        <time datetime="14:00">2:00 PM</time>
                    </article>

                    <a class="availability-link" href="patient/appointment.php">View all available slots <span aria-hidden="true">→</span></a>
                </aside>
            </div>
        </section>

        <section class="departments section" id="doctors">
            <div class="container">
                <div class="section-heading">
                    <div>
                        <p class="eyebrow">Specialists</p>
                        <h2>Find care by department</h2>
                    </div>
                    <a href="patient/appointment.php">Browse all departments <span aria-hidden="true">→</span></a>
                </div>

                <div class="department-grid">
                    <a class="department-card" href="patient/appointment.php?department=cardiology">
                        <span class="department-icon" aria-hidden="true">♥</span>
                        <div><h3>Cardiology</h3><p>Heart and vascular care</p></div>
                        <span class="card-arrow" aria-hidden="true">→</span>
                    </a>
                    <a class="department-card" href="patient/appointment.php?department=orthopaedics">
                        <span class="department-icon" aria-hidden="true">骨</span>
                        <div><h3>Orthopaedics</h3><p>Bones and joint care</p></div>
                        <span class="card-arrow" aria-hidden="true">→</span>
                    </a>
                    <a class="department-card" href="patient/appointment.php?department=neurology">
                        <span class="department-icon" aria-hidden="true">◎</span>
                        <div><h3>Neurology</h3><p>Brain and nerve care</p></div>
                        <span class="card-arrow" aria-hidden="true">→</span>
                    </a>
                    <a class="department-card" href="patient/appointment.php?department=pediatrics">
                        <span class="department-icon" aria-hidden="true">○</span>
                        <div><h3>Paediatrics</h3><p>Care for children</p></div>
                        <span class="card-arrow" aria-hidden="true">→</span>
                    </a>
                </div>
            </div>
        </section>

        <section class="process section" id="about">
            <div class="container">
                <div class="section-heading">
                    <div>
                        <p class="eyebrow">How it works</p>
                        <h2>Book an appointment in three steps</h2>
                    </div>
                </div>

                <div class="process-grid">
                    <article>
                        <span class="step-number">01</span>
                        <h3>Choose a doctor</h3>
                        <p>Filter by department, consultation date, or doctor name.</p>
                    </article>
                    <article>
                        <span class="step-number">02</span>
                        <h3>Select a time slot</h3>
                        <p>Check available timings and choose the slot that suits you.</p>
                    </article>
                    <article>
                        <span class="step-number">03</span>
                        <h3>Confirm your visit</h3>
                        <p>Share the required details and receive your appointment summary.</p>
                    </article>
                </div>
            </div>
        </section>

        <section class="schemes section" id="schemes">
            <div class="container schemes-panel">
                <div>
                    <p class="eyebrow">Healthcare support</p>
                    <h2>Check available health schemes</h2>
                    <p>Find eligibility details and government or insurance assistance before your visit.</p>
                </div>
                <a class="button button-light" href="patient/schemes.php">View schemes</a>
            </div>
        </section>
    </main>

    <footer class="site-footer">
        <div class="container footer-grid">
            <div>
                <a class="brand footer-brand" href="index.php">
                    <span class="brand-mark" aria-hidden="true">
                        <svg viewBox="0 0 32 32"><path d="M13 5h6v8h8v6h-8v8h-6v-8H5v-6h8V5Z"/></svg>
                    </span>
                    <span>Find Your Slots</span>
                </a>
                <p>Simple and secure hospital appointment booking.</p>
            </div>
            <div>
                <h2>Patient</h2>
                <a href="patient/appointment.php">Appointments</a>
                <a href="patient/schemes.php">Health schemes</a>
            </div>
            <div>
                <h2>Account</h2>
                <a href="login.php">Log in</a>
                <a href="register.php">Create account</a>
            </div>
        </div>
        <div class="container footer-bottom">
            <span>&copy; <?php echo date('Y'); ?> Find Your Slots</span>
            <span>Appointment and patient support</span>
        </div>
    </footer>

    <script src="assets/js/script.js"></script>
</body>
</html>
