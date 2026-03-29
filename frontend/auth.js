const apiUrl = 'http://localhost:3000';

async function register() {
    const full_name = document.getElementById('fullName').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if(!full_name || !email || !password || !confirmPassword) return alert("Please fill all fields!");
    
    // Check if passwords match
    if(password !== confirmPassword) {
        return alert("Passwords do not match!");
    }

    const res = await fetch(`${apiUrl}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name, email, password })
    });
    
    const data = await res.json();
    if(res.ok) {
        alert("Registration Successful! Please login.");
        window.location.href = 'login.html';
    } else {
        alert(data.message);
    }
}

async function login() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if(!email || !password) return alert("Please fill all fields!");

    const res = await fetch(`${apiUrl}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });
    
    const data = await res.json();
    if(res.ok) {
        localStorage.setItem('userId', data.userId);
        localStorage.setItem('userName', data.name);
        window.location.href = 'index.html';
    } else {
        alert(data.message);
    }
}