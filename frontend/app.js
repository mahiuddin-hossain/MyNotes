const apiUrl = 'http://localhost:3000/notes';

// Authentication Check
const userId = localStorage.getItem('userId');
const userName = localStorage.getItem('userName');

if (!userId) {
    window.location.href = 'login.html';
} else {
    document.getElementById('userNameDisplay').innerText = userName;
}

function logout() {
    localStorage.clear();
    window.location.href = 'login.html';
}

// Modal Logic
const modal = document.getElementById('noteModal');
const titleInput = document.getElementById('title');
const contentInput = document.getElementById('content');
const noteIdInput = document.getElementById('noteId');
const modalTitle = document.getElementById('modalTitle');
const saveBtn = document.getElementById('saveBtn');

function openModal() {
    modal.classList.add('active');
    // Clear form for new note
    noteIdInput.value = '';
    titleInput.value = '';
    contentInput.value = '';
    modalTitle.innerText = 'Add New Note';
    saveBtn.innerText = 'Save Note';
}

function closeModal() {
    modal.classList.remove('active');
}

// CRUD Operations
const notesContainer = document.getElementById('notesContainer');

// Fetch notes specific to the logged-in user
async function fetchNotes() {
    try {
        const response = await fetch(`${apiUrl}?userId=${userId}`);
        const notes = await response.json();
        
        notesContainer.innerHTML = ''; // আগের কন্টেন্ট ক্লিয়ার করা

        // ================= EMPTY STATE CHECK =================
        if (notes.length === 0) {
            notesContainer.innerHTML = `
                <div class="empty-state">
                    <!-- সুন্দর একটি Document SVG Icon -->
                    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2ZM18 20H6V4H13V9H18V20ZM16 11H8V13H16V11ZM16 15H8V17H16V15Z"/>
                    </svg>
                    <h3>No Notes Yet!</h3>
                    <p>You haven't added any notes. Click the <b>'+'</b> button below to create your first note.</p>
                </div>
            `;
            return; // নিচে আর কোড রান করবে না
        }

        // যদি নোট থাকে, তবে সেগুলো কার্ড আকারে দেখাবে
        notes.forEach(note => {
            const noteElement = document.createElement('div');
            noteElement.className = 'note-card';
            noteElement.innerHTML = `
                <h3>${note.title}</h3>
                <p>${note.content}</p>
                <div class="card-actions">
                    <button class="btn-edit" onclick="editNote(${note.id}, '${note.title.replace(/'/g, "\\'")}', '${note.content.replace(/'/g, "\\'")}')">Edit</button>
                    <button class="btn-delete" onclick="deleteNote(${note.id})">Delete</button>
                </div>
            `;
            notesContainer.appendChild(noteElement);
        });
    } catch (error) {
        console.error("Error fetching notes:", error);
    }
}

async function saveNote() {
    const title = titleInput.value;
    const content = contentInput.value;
    const id = noteIdInput.value;

    if (!title || !content) return alert("Please enter title and content");

    if (id) {
        // UPDATE 
        await fetch(`${apiUrl}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, content })
        });
    } else {
        // ADD 
        await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: userId, title, content })
        });
    }

    closeModal();
    fetchNotes();
}

function editNote(id, title, content) {
    noteIdInput.value = id;
    titleInput.value = title;
    contentInput.value = content;
    modalTitle.innerText = 'Edit Note';
    saveBtn.innerText = 'Update Note';
    modal.classList.add('active'); // Open Modal
}

async function deleteNote(id) {
    if (confirm("Are you sure you want to delete this note? 🗑️")) {
        await fetch(`${apiUrl}/${id}`, { method: 'DELETE' });
        fetchNotes();
    }
}

// Initial Fetch
fetchNotes();