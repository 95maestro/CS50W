document.addEventListener('DOMContentLoaded', function() {
    if (document.querySelector('#list-TO_APPLY')) {
        loadBoard();
        document.querySelector('#create-app-form').onsubmit = createApplication;
        document.querySelector('#edit-app-form').onsubmit = saveEditedApplication;
        const inputs = document.querySelectorAll('#app-company, #app-position, #app-url, #edit-app-company, #edit-app-position, #edit-app-url');
        inputs.forEach(input => {
            input.addEventListener('input', function() {
                if (this.classList.contains('is-invalid')) {
                     if (this.id.includes('url')) {
                         if (validateUrl(this.value)) this.classList.remove('is-invalid');
                     } else if (this.value.trim()) {
                         this.classList.remove('is-invalid');
                     }
                }
            });
        });
    }
});
function loadBoard() {
    document.querySelectorAll('.app-list').forEach(div => div.innerHTML = '');
    fetch('/api/applications')
    .then(response => response.json())
    .then(apps => {
        apps.forEach(app => {
            const card = createCard(app);
            const column = document.querySelector(`#list-${app.status}`);
            if (column) column.append(card);
        });
    });
}
function createCard(app) {
    const div = document.createElement('div');
    div.className = 'card mb-3';
    const appData = JSON.stringify(app).replace(/"/g, '&quot;');
    const notesHtml = app.notes ? 
        `<div class="mt-2 text-muted small" style="border-left: 3px solid #dee2e6; padding-left: 8px;">
            <em>${app.notes}</em>
         </div>` : '';
    const urlHtml = app.url ? 
        `<a href="${app.url}" target="_blank" class="badge-link mt-2">
            🔗 Visit Link
         </a>` : '';
    div.innerHTML = `
        <div class="card-body">
            <div class="d-flex justify-content-between align-items-start mb-1">
                <h6 class="card-title font-weight-bold text-dark mb-0" style="font-size: 1.1rem;">
                    ${app.company}
                </h6>
                <div class="text-right">
                    <span class="action-icon mr-2 text-primary" onclick="openEditModal(${appData})" title="Edit">✎</span>
                    <span class="action-icon text-danger" onclick="deleteApplication(${app.id})" title="Delete">×</span>
                </div>
            </div>
            <p class="card-text text-primary font-weight-bold mb-0">${app.position}</p>
            <small class="text-muted" style="font-size: 0.75rem;">Updated: ${app.last_updated}</small>
            <div class="mb-2">
                ${urlHtml}
            </div>
            ${notesHtml}
        </div>
        <div class="card-footer">
            ${generateFooterControls(app)}
        </div>
    `;
    return div;
}
function generateFooterControls(app) {
    const flow = ['TO_APPLY', 'APPLIED', 'INTERVIEW', 'OFFER'];
    const currentIdx = flow.indexOf(app.status);
    if (app.status === 'REJECTED') {
        return `
            <button class="btn btn-sm btn-outline-secondary btn-block" onclick="updateStatus(${app.id}, 'TO_APPLY')">
                ↺ Restart Application
            </button>
        `;
    }
    let buttons = '';
    buttons += '<div class="d-flex justify-content-between mb-2">';
    if (currentIdx > 0) {
        const prevStatus = flow[currentIdx - 1];
        buttons += `<button class="btn btn-sm btn-light border" onclick="updateStatus(${app.id}, '${prevStatus}')">← Back</button>`;
    } else {
        buttons += `<div></div>`;
    }
    if (currentIdx < flow.length - 1) {
        const nextStatus = flow[currentIdx + 1];
        buttons += `<button class="btn btn-sm btn-primary" onclick="updateStatus(${app.id}, '${nextStatus}')">Next →</button>`;
    }
    buttons += '</div>';
    if (app.status === 'APPLIED' || app.status === 'INTERVIEW') {
        buttons += `
            <button class="btn btn-sm btn-outline-danger btn-block" style="font-size: 0.8rem;" onclick="updateStatus(${app.id}, 'REJECTED')">
                Reject Application
            </button>
        `;
    }
    return buttons;
}
function updateStatus(id, newStatus) {
    fetch(`/api/application/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
    })
    .then(() => loadBoard());
}
function deleteApplication(id) {
    if (confirm("Are you sure you want to delete this application?")) {
        fetch(`/api/application/${id}`, {
            method: 'DELETE'
        })
        .then(() => loadBoard());
    }
}
function openEditModal(app) {
    document.querySelector('#edit-app-id').value = app.id;
    document.querySelector('#edit-app-company').value = app.company;
    document.querySelector('#edit-app-position').value = app.position;
    document.querySelector('#edit-app-url').value = app.url || '';
    document.querySelector('#edit-app-notes').value = app.notes || '';
    document.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
    $('#editAppModal').modal('show');
}
function validateUrl(val) {
    val = val.trim();
    if (!val) return true;
    if (val.startsWith('.')) return false;
    if (!val.includes('.')) return false;
    if (val.endsWith('.')) return false;
    if (val.startsWith('www.') && (val.match(/\./g) || []).length < 2) {
        return false;
    }
    const parts = val.split('.');
    if (parts[parts.length - 1].length < 2) return false;
    return true;
}
function validateForm(companyInput, positionInput, urlInput) {
    let isValid = true;
    if (!companyInput.value.trim()) {
        companyInput.classList.add('is-invalid');
        isValid = false;
    } else {
        companyInput.classList.remove('is-invalid');
    }
    if (!positionInput.value.trim()) {
        positionInput.classList.add('is-invalid');
        isValid = false;
    } else {
        positionInput.classList.remove('is-invalid');
    }
    if (!validateUrl(urlInput.value)) {
        urlInput.classList.add('is-invalid');
        isValid = false;
    } else {
        urlInput.classList.remove('is-invalid');
    }
    return isValid;
}
function saveEditedApplication(event) {
    event.preventDefault();
    const id = document.querySelector('#edit-app-id').value;
    const companyInput = document.querySelector('#edit-app-company');
    const positionInput = document.querySelector('#edit-app-position');
    const urlInput = document.querySelector('#edit-app-url');
    if (!validateForm(companyInput, positionInput, urlInput)) return;
    let url = urlInput.value;
    if (url && !url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
    }
    fetch(`/api/application/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
            company: companyInput.value,
            position: positionInput.value,
            url: url,
            notes: document.querySelector('#edit-app-notes').value
        })
    })
    .then(() => {
        $('#editAppModal').modal('hide');
        loadBoard();
    });
}
function createApplication(event) {
    event.preventDefault();
    const companyInput = document.querySelector('#app-company');
    const positionInput = document.querySelector('#app-position');
    const urlInput = document.querySelector('#app-url');
    if (!validateForm(companyInput, positionInput, urlInput)) return;
    let url = urlInput.value;
    if (url && !url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
    }
    fetch('/api/applications', {
        method: 'POST',
        body: JSON.stringify({
            company: companyInput.value,
            position: positionInput.value,
            url: url,
            notes: document.querySelector('#app-notes').value
        })
    })
    .then(response => response.json())
    .then(() => {
        $('#newAppModal').modal('hide');
        document.querySelector('#create-app-form').reset();
        companyInput.classList.remove('is-invalid');
        positionInput.classList.remove('is-invalid');
        urlInput.classList.remove('is-invalid');
        loadBoard();
    });
}