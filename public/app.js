(() => {
  const loginCard = document.getElementById('loginCard');
  const appCard = document.getElementById('appCard');
  const loginBtn = document.getElementById('loginBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  const loginError = document.getElementById('loginError');
  const empError = document.getElementById('empError');
  const tbody = document.getElementById('employeesTbody');

  const state = { token: localStorage.getItem('token') };

  function setAuth(token) {
    state.token = token;
    if (token) localStorage.setItem('token', token); else localStorage.removeItem('token');
  }

  function showApp() {
    loginCard.classList.add('hidden');
    appCard.classList.remove('hidden');
    logoutBtn.classList.remove('hidden');
    refresh();
  }
  function showLogin() {
    loginCard.classList.remove('hidden');
    appCard.classList.add('hidden');
    logoutBtn.classList.add('hidden');
  }

  async function api(path, options = {}) {
    const res = await fetch(path, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
        ...(state.token ? { Authorization: `Bearer ${state.token}` } : {})
      }
    });
    if (res.status === 204) return null;
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  }

  loginBtn.addEventListener('click', async () => {
    loginError.textContent = '';
    try {
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      const data = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      setAuth(data.token);
      showApp();
    } catch (e) {
      loginError.textContent = e.message;
    }
  });

  logoutBtn.addEventListener('click', () => {
    setAuth(null);
    showLogin();
  });

  async function refresh() {
    empError.textContent = '';
    try {
      const employees = await api('/api/employees');
      tbody.innerHTML = '';
      for (const emp of employees) {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${emp.id}</td>
          <td>${emp.first_name} ${emp.last_name}</td>
          <td>${emp.email}</td>
          <td>${emp.phone ?? ''}</td>
          <td>${emp.position ?? ''}</td>
          <td>${emp.salary ?? ''}</td>
          <td>
            <button data-action="edit" data-id="${emp.id}">Edit</button>
            <button data-action="delete" data-id="${emp.id}" class="secondary">Delete</button>
          </td>`;
        tbody.appendChild(tr);
      }
    } catch (e) {
      empError.textContent = e.message;
    }
  }

  document.getElementById('createBtn').addEventListener('click', async () => {
    empError.textContent = '';
    try {
      const first_name = document.getElementById('first_name').value.trim();
      const last_name = document.getElementById('last_name').value.trim();
      const email = document.getElementById('emp_email').value.trim();
      const phone = document.getElementById('phone').value.trim();
      const position = document.getElementById('position').value.trim();
      const salaryValue = document.getElementById('salary').value;
      const salary = salaryValue === '' ? null : Number(salaryValue);
      await api('/api/employees', { method: 'POST', body: JSON.stringify({ first_name, last_name, email, phone, position, salary }) });
      document.getElementById('first_name').value = '';
      document.getElementById('last_name').value = '';
      document.getElementById('emp_email').value = '';
      document.getElementById('phone').value = '';
      document.getElementById('position').value = '';
      document.getElementById('salary').value = '';
      await refresh();
    } catch (e) {
      empError.textContent = e.message;
    }
  });

  tbody.addEventListener('click', async (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    const id = Number(button.dataset.id);
    const action = button.dataset.action;
    if (action === 'delete') {
      try {
        await api(`/api/employees/${id}`, { method: 'DELETE' });
        await refresh();
      } catch (err) {
        empError.textContent = err.message;
      }
    } else if (action === 'edit') {
      const first_name = prompt('First name:');
      if (first_name === null) return;
      const last_name = prompt('Last name:');
      if (last_name === null) return;
      const email = prompt('Email:');
      if (email === null) return;
      const phone = prompt('Phone (optional):');
      const position = prompt('Position (optional):');
      const salaryStr = prompt('Salary (optional):');
      const salary = salaryStr ? Number(salaryStr) : null;
      try {
        await api(`/api/employees/${id}`, { method: 'PUT', body: JSON.stringify({ first_name, last_name, email, phone, position, salary }) });
        await refresh();
      } catch (err) {
        empError.textContent = err.message;
      }
    }
  });

  if (state.token) {
    showApp();
  } else {
    showLogin();
  }
})();


