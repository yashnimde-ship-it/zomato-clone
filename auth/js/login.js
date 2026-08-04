// ==========================================================================
// ZOMATO AUTHENTICATION FRONTEND LOGIC
// Dynamic forms, client-side validation, toast notifications, Supabase integration
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
    // Check if loaded over file:// protocol
    checkProtocol();

    // Parse URL parameter to automatically switch to signup mode if requested
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('signup') === 'true') {
        switchForm('signup');
    } else {
        switchForm('login');
    }

    // Attach form submit handlers
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('signupForm').addEventListener('submit', handleSignup);
    document.getElementById('forgotForm').addEventListener('submit', handleForgotPassword);

    // Google Login button action
    document.getElementById('googleLoginBtn').addEventListener('click', handleGoogleLogin);
});

/**
 * Warn developer if the application is running via file:// protocol
 */
function checkProtocol() {
    if (window.location.protocol === 'file:') {
        showToast(
            "Running via file://. Note that Supabase Auth (especially Google OAuth) requires an HTTP/HTTPS server (e.g. VS Code Live Server) to work correctly.",
            "info"
        );
    }
}

/**
 * Handle switching between Forms: 'login', 'signup', 'forgot'
 */
function switchForm(mode) {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const forgotForm = document.getElementById('forgotForm');
    const title = document.getElementById('authTitle');
    const subtitle = document.getElementById('authSubtitle');

    // Reset validation errors when switching forms
    clearErrors();

    // Deactivate all forms
    loginForm.classList.remove('active');
    signupForm.classList.remove('active');
    forgotForm.classList.remove('active');

    if (mode === 'signup') {
        signupForm.classList.add('active');
        title.innerText = "Create Account";
        subtitle.innerText = "Sign up to start ordering the best food near you!";
    } else if (mode === 'forgot') {
        forgotForm.classList.add('active');
        title.innerText = "Reset Password";
        subtitle.innerText = "Enter your registered email address to receive a secure reset link.";
    } else {
        loginForm.classList.add('active');
        title.innerText = "Welcome Back!";
        subtitle.innerText = "Sign in with your email and password.";
    }
}

/**
 * Input validation helpers
 */
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function showInputError(inputId, message) {
    const inputElement = document.getElementById(inputId);
    inputElement.classList.add('error');
    
    // Find the error element in the form-group container
    const formGroup = inputElement.closest('.form-group');
    const errorMsg = formGroup.querySelector('.error-msg');
    if (errorMsg) {
        errorMsg.innerText = message;
        errorMsg.classList.add('active');
    }
}

function clearErrors() {
    document.querySelectorAll('.form-input').forEach(input => {
        input.classList.remove('error');
    });
    document.querySelectorAll('.error-msg').forEach(err => {
        err.classList.remove('active');
        err.innerText = '';
    });
}

/**
 * Handle email and password Login
 */
async function handleLogin(e) {
    e.preventDefault();
    clearErrors();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    let isValid = true;

    if (!email) {
        showInputError('loginEmail', 'Email is required');
        isValid = false;
    } else if (!validateEmail(email)) {
        showInputError('loginEmail', 'Please enter a valid email address');
        isValid = false;
    }

    if (!password) {
        showInputError('loginPassword', 'Password is required');
        isValid = false;
    }

    if (!isValid) return;

    setLoading('loginSubmitBtn', true, 'Signing In...');

    try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) {
            showToast(error.message, 'error');
        } else {
            showToast('Sign in successful! Redirecting...', 'success');
            setTimeout(() => {
                window.location.href = '../index.html';
            }, 1500);
        }
    } catch (err) {
        console.error("Login exception:", err);
        showToast("An unexpected error occurred. Please check your Supabase configuration.", "error");
    } finally {
        setLoading('loginSubmitBtn', false, 'Sign In');
    }
}

/**
 * Handle new user Registration
 */
async function handleSignup(e) {
    e.preventDefault();
    clearErrors();

    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;

    let isValid = true;

    if (!name) {
        showInputError('signupName', 'Full name is required');
        isValid = false;
    }

    if (!email) {
        showInputError('signupEmail', 'Email is required');
        isValid = false;
    } else if (!validateEmail(email)) {
        showInputError('signupEmail', 'Please enter a valid email address');
        isValid = false;
    }

    if (!password) {
        showInputError('signupPassword', 'Password is required');
        isValid = false;
    } else if (password.length < 8) {
        showInputError('signupPassword', 'Password must be at least 8 characters');
        isValid = false;
    }

    if (!confirmPassword) {
        showInputError('signupConfirmPassword', 'Confirm password is required');
        isValid = false;
    } else if (password !== confirmPassword) {
        showInputError('signupConfirmPassword', 'Passwords do not match');
        isValid = false;
    }

    if (!isValid) return;

    setLoading('signupSubmitBtn', true, 'Creating Account...');

    try {
        // Sign up with Supabase Auth
        // The display name is stored in metadata which the DB trigger will sync into profiles
        const { data, error } = await supabaseClient.auth.signUp({
            email: email,
            password: password,
            options: {
                data: {
                    full_name: name,
                    provider: 'email'
                }
            }
        });

        if (error) {
            showToast(error.message, 'error');
        } else {
            // Check if user is logged in immediately (auto-confirm enabled on Supabase)
            if (data.session) {
                showToast('Registration successful! Redirecting...', 'success');
                setTimeout(() => {
                    window.location.href = '../index.html';
                }, 1500);
            } else {
                showToast('Signup successful! Check your email for a verification link.', 'success');
                // Switch back to login page
                setTimeout(() => {
                    switchForm('login');
                    document.getElementById('loginEmail').value = email;
                }, 3000);
            }
        }
    } catch (err) {
        console.error("Signup exception:", err);
        showToast("An unexpected error occurred. Please check your Supabase configuration.", "error");
    } finally {
        setLoading('signupSubmitBtn', false, 'Create Account');
    }
}

/**
 * Handle Forgot Password Reset Request
 */
async function handleForgotPassword(e) {
    e.preventDefault();
    clearErrors();

    const email = document.getElementById('forgotEmail').value.trim();

    if (!email) {
        showInputError('forgotEmail', 'Email is required');
        return;
    } else if (!validateEmail(email)) {
        showInputError('forgotEmail', 'Please enter a valid email address');
        return;
    }

    setLoading('forgotSubmitBtn', true, 'Sending Link...');

    try {
        const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin + '/auth/reset-password.html'
        });

        if (error) {
            showToast(error.message, 'error');
        } else {
            showToast('Reset email sent! Please check your inbox.', 'success');
            setTimeout(() => {
                switchForm('login');
                document.getElementById('loginEmail').value = email;
            }, 3000);
        }
    } catch (err) {
        console.error("Forgot password exception:", err);
        showToast("An unexpected error occurred.", "error");
    } finally {
        setLoading('forgotSubmitBtn', false, 'Send Reset Link');
    }
}

/**
 * Handle Google Single Sign-On (OAuth)
 */
async function handleGoogleLogin() {
    try {
        const { error } = await supabaseClient.auth.signInWithOAuth({
            provider: 'google',
            options: {
                // Redirect back to index.html at root level
                redirectTo: window.location.origin + '/index.html'
            }
        });

        if (error) {
            showToast(error.message, 'error');
        }
    } catch (err) {
        console.error("Google OAuth exception:", err);
        showToast("Could not connect to Google OAuth service.", "error");
    }
}

/**
 * Dynamic button spinner loading effect
 */
function setLoading(buttonId, isLoading, loadingText) {
    const btn = document.getElementById(buttonId);
    if (!btn) return;
    
    if (isLoading) {
        btn.disabled = true;
        btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> ${loadingText}`;
    } else {
        btn.disabled = false;
        btn.innerHTML = loadingText;
    }
}

/**
 * Toast Notification Builder
 */
function showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    let iconClass = 'fa-circle-info';
    if (type === 'success') {
        iconClass = 'fa-circle-check';
    } else if (type === 'error') {
        iconClass = 'fa-circle-exclamation';
    }

    toast.innerHTML = `
        <div class="toast-icon">
            <i class="fa-solid ${iconClass}"></i>
        </div>
        <div class="toast-message">${message}</div>
        <button class="toast-close" aria-label="Close message">
            <i class="fa-solid fa-xmark"></i>
        </button>
    `;

    container.appendChild(toast);

    // Trigger animate-in
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);

    // Setup auto dismiss
    const autoDismissTimer = setTimeout(() => {
        dismissToast(toast);
    }, 4000);

    // Manual close handler
    toast.querySelector('.toast-close').addEventListener('click', () => {
        clearTimeout(autoDismissTimer);
        dismissToast(toast);
    });
}

function dismissToast(toast) {
    toast.classList.remove('show');
    // Remove element from DOM after transition finishes
    toast.addEventListener('transitionend', () => {
        toast.remove();
    });
}
