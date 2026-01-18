const API_URL = 'http://localhost:5000/blogs';

// ============ FUNCTIONS ============

// show alert messages
function showAlert(message, type = 'success', elementId = 'alert') {
  const alertDiv = document.getElementById(elementId);
  alertDiv.textContent = message;
  alertDiv.className = `alert ${type}`;
  setTimeout(() => {
    alertDiv.className = 'alert';
  }, 5000);
}

// upload blog posts
async function loadBlogs() {
  try {
    const response = await fetch(API_URL);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();

    if (result.success) {
      displayBlogs(result.data);
    } else {
      console.error('API Error:', result.message);
      showAlert('Ошибка: ' + result.message, 'error');
    }
  } catch (error) {
    console.error('Connecting error:', error);
    showAlert('Error to connect to server: ' + error.message, 'error');
  }
}

// Show all blog posts 
function displayBlogs(blogs) {
  const container = document.getElementById('postsContainer');

  if (blogs.length === 0) {
    container.innerHTML = '<div class="empty-state">There are no any posts. Create your first post!</div>';
    return;
  }

  container.innerHTML = '<div class="posts-grid">' + blogs.map(blog => `
    <div class="blog-card">
      <div class="blog-id"><strong>ID:</strong> ${blog._id}</div>
      <h2>${blog.title}</h2>
      <p>${blog.body}</p>
      <div class="blog-meta">
        ${blog.author} &
        ${new Date(blog.createdAt).toLocaleDateString('ru-RU')}
      </div>
      <div class="card-buttons">
        <button class="btn-small btn-edit" onclick="editBlog('${blog._id}', '${escapeHtml(blog.title)}', '${escapeHtml(blog.body)}', '${blog.author}')">
           Edit
        </button>
        <button class="btn-small btn-delete" onclick="deleteBlog('${blog._id}', '${escapeHtml(blog.title)}')">
           Delete
        </button>
      </div>
    </div>
  `).join('') + '</div>';
}

//  HTML escape function
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

// Create or update blog post
document.getElementById('blogForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const title = document.getElementById('title').value.trim();
  const body = document.getElementById('body').value.trim();
  const author = document.getElementById('author').value.trim() || 'Anonymous';
  const submitBtn = document.getElementById('submitBtn');
  const editId = submitBtn.dataset.editId;

  if (!title || !body) {
    showAlert('Fill in all required fields!', 'error');
    return;
  }

  try {
    submitBtn.disabled = true;
    submitBtn.textContent = ' Processing...';

    const method = editId ? 'PUT' : 'POST';
    const url = editId ? `${API_URL}/${editId}` : API_URL;

    const response = await fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, body, author })
    });

    const result = await response.json();

    if (result.success) {
      showAlert(result.message, 'success');
      document.getElementById('blogForm').reset();
      submitBtn.textContent = editId ? ' Edit post' : ' Create post';
      delete submitBtn.dataset.editId;
      loadBlogs();
    } else {
      showAlert(result.message, 'error');
    }
  } catch (error) {
    showAlert('Error to save post', 'error');
    console.error(error);
  } finally {
    submitBtn.disabled = false;
  }
});

// Update post
function editBlog(id, title, body, author) {
  document.getElementById('title').value = title;
  document.getElementById('body').value = body;
  document.getElementById('author').value = author;
  
  const submitBtn = document.getElementById('submitBtn');
  submitBtn.dataset.editId = id;
  submitBtn.textContent = ' Edit post';
  
  document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
}

// Delete post
async function deleteBlog(id, title) {
  if (!confirm(`Are u sure about deleting current post?? "${title}"?`)) {
    return;
  }

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });

    const result = await response.json();

    if (result.success) {
      showAlert(result.message, 'success');
      loadBlogs();
    } else {
      showAlert(result.message, 'error');
    }
  } catch (error) {
    showAlert('Error to delete post', 'error');
    console.error(error);
  }
}

// Search post by ID
document.getElementById('searchForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const searchId = document.getElementById('searchId').value.trim();

  if (!searchId) {
    showAlert('Enter post ID', 'error', 'searchAlert');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/${searchId}`);
    const result = await response.json();
    const searchResult = document.getElementById('searchResult');

    if (result.success) {
      searchResult.innerHTML = `
        <div class="blog-card" style="border-left: 5px solid #28a745;">
          <h3>${result.data.title}</h3>
          <p>${result.data.body}</p>
          <div class="blog-meta">
             ${result.data.author} |  ${new Date(result.data.createdAt).toLocaleDateString('ru-RU')}
          </div>
          <div class="card-buttons">
            <button class="btn-small btn-edit" onclick="editBlog('${result.data._id}', '${escapeHtml(result.data.title)}', '${escapeHtml(result.data.body)}', '${result.data.author}')">
               Update
            </button>
            <button class="btn-small btn-delete" onclick="deleteBlog('${result.data._id}', '${escapeHtml(result.data.title)}')">
              Delete
            </button>
          </div>
        </div>
      `;
      showAlert('Post found!', 'success', 'searchAlert');
    } else {
      searchResult.innerHTML = '';
      showAlert(result.message, 'error', 'searchAlert');
    }
  } catch (error) {
    showAlert('Error to search post', 'error', 'searchAlert');
    console.error(error);
  }
});

// Clear search form
document.getElementById('clearSearchBtn').addEventListener('click', () => {
  document.getElementById('searchForm').reset();
  document.getElementById('searchResult').innerHTML = '';
  document.getElementById('searchAlert').className = 'alert';
});

// Upload posts on page load
document.addEventListener('DOMContentLoaded', () => {
  loadBlogs();
  
  // Update posts every 5 seconds
  setInterval(loadBlogs, 5000);
});
