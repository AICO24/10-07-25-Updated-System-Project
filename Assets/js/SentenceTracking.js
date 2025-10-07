window.SentenceTracking = {
    init(container) {
        console.log("SentenceTracking initialized");
        
        const modal = document.getElementById("sentenceModal");
        const openModalBtn = document.getElementById("openModalBtn");
        const closeModalBtn = document.getElementById("closeModalBtn");
        const form = document.getElementById("sentenceForm");
        const tableBody = document.getElementById("sentenceTableBody");
        const loadingIcon = document.getElementById("loadingIcon");
        const modalTitle = document.getElementById("modalTitle");

        let editMode = false;
        let currentSentenceId = null;
        
        // API endpoint
        const API_ENDPOINT = "../SentenceTracking/api.php";

        // Load sentences on initialization
        loadSentences();
        
        // Handle inmate selection
        const inmateSelect = document.getElementById('inmate_id');
        const inmateNameField = document.getElementById('inmate_name');
        
        if (inmateSelect && inmateNameField) {
            inmateSelect.onchange = () => {
                const selectedOption = inmateSelect.options[inmateSelect.selectedIndex];
                if (selectedOption.value) {
                    inmateNameField.value = selectedOption.dataset.name || '';
                } else {
                    inmateNameField.value = '';
                }
            };
        }

        // Open modal
        if (openModalBtn) {
            openModalBtn.onclick = () => {
                modal.style.display = "flex";
                form.reset();
                modalTitle.textContent = "Add Sentence Record";
                editMode = false;
                currentSentenceId = null;
                
                // Reset inmate selection
                const inmateSelect = document.getElementById('inmate_id');
                const inmateNameField = document.getElementById('inmate_name');
                if (inmateSelect) inmateSelect.value = '';
                if (inmateNameField) inmateNameField.value = '';
            };
        }

        // Close modal
        if (closeModalBtn) {
            closeModalBtn.onclick = () => (modal.style.display = "none");
        }
        
        window.onclick = (e) => {
            if (e.target === modal) modal.style.display = "none";
        };

        // Handle form submit
        if (form) {
            form.onsubmit = async (e) => {
                e.preventDefault();
                if (loadingIcon) loadingIcon.style.display = "inline-block";

                try {
                    const formData = new FormData(form);
                    formData.append('action', 'save_sentence');
                    
                    if (editMode && currentSentenceId) {
                        formData.append('sentence_id', currentSentenceId);
                    }

                    const response = await fetch(API_ENDPOINT, {
                        method: 'POST',
                        body: formData
                    });

                    const result = await response.json();
                    
                    if (result.success) {
                        alert(result.message);
                        form.reset();
                        modal.style.display = "none";
                        loadSentences(); // Reload the table
                    } else {
                        alert('Error: ' + result.message);
                    }
                } catch (error) {
                    alert('Error: ' + error.message);
                } finally {
                    if (loadingIcon) loadingIcon.style.display = "none";
                }
            };
        }

        // Load sentences from API
        async function loadSentences() {
            try {
                const response = await fetch(`${API_ENDPOINT}?action=sentences`);
                const result = await response.json();
                
                if (result.success) {
                    renderSentences(result.data);
                } else {
                    console.error('Error loading sentences:', result.message);
                }
            } catch (error) {
                console.error('Error loading sentences:', error);
            }
        }

        // Render sentences in table
        function renderSentences(sentences) {
            if (!tableBody) return;
            
            tableBody.innerHTML = '';
            
            sentences.forEach((sentence, index) => {
                const row = tableBody.insertRow();
                row.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${sentence.inmate_id}</td>
                    <td>${sentence.first_name} ${sentence.last_name}</td>
                    <td>${formatDate(sentence.date_arrested)}</td>
                    <td>${formatDate(sentence.date_convicted)}</td>
                    <td>${sentence.sentence_length_years} years</td>
                    <td>${sentence.credits_months} months</td>
                    <td>${formatDate(sentence.expected_release_date)}</td>
                    <td><span class="status ${sentence.status.toLowerCase()}">${sentence.status}</span></td>
                    <td>
                        <button class="edit-btn" data-id="${sentence.sentence_id}">Edit</button>
                        <button class="delete-btn" data-id="${sentence.sentence_id}">Delete</button>
                    </td>
                `;
            });

            // Attach event listeners to buttons
            attachRowEvents();
        }

        // Attach event listeners to table rows
        function attachRowEvents() {
            // Edit buttons
            document.querySelectorAll('.edit-btn').forEach(btn => {
                btn.onclick = async () => {
                    const sentenceId = btn.dataset.id;
                    await loadSentenceForEdit(sentenceId);
                };
            });

            // Delete buttons
            document.querySelectorAll('.delete-btn').forEach(btn => {
                btn.onclick = async () => {
                    const sentenceId = btn.dataset.id;
                    if (confirm('Are you sure you want to delete this sentence record?')) {
                        await deleteSentence(sentenceId);
                    }
                };
            });
        }

        // Load sentence for editing
        async function loadSentenceForEdit(sentenceId) {
            try {
                const response = await fetch(`${API_ENDPOINT}?action=get_sentence&sentence_id=${sentenceId}`);
                const result = await response.json();
                
                if (result.success) {
                    const sentence = result.data;
                    
                    // Fill form with sentence data
                    document.getElementById('sentence_id').value = sentence.sentence_id;
                    document.getElementById('inmate_id').value = sentence.inmate_id;
                    document.getElementById('inmate_name').value = `${sentence.first_name} ${sentence.last_name}`;
                    document.getElementById('date_arrested').value = sentence.date_arrested;
                    document.getElementById('date_convicted').value = sentence.date_convicted;
                    document.getElementById('sentence_length').value = sentence.sentence_length_years;
                    document.getElementById('credits').value = sentence.credits_months;
                    document.getElementById('status').value = sentence.status;
                    
                    // Show modal in edit mode
                    modalTitle.textContent = "Edit Sentence Record";
                    editMode = true;
                    currentSentenceId = sentenceId;
                    modal.style.display = "flex";
                } else {
                    alert('Error loading sentence: ' + result.message);
                }
            } catch (error) {
                alert('Error loading sentence: ' + error.message);
            }
        }

        // Delete sentence
        async function deleteSentence(sentenceId) {
            try {
                const formData = new FormData();
                formData.append('action', 'delete_sentence');
                formData.append('sentence_id', sentenceId);

                const response = await fetch(API_ENDPOINT, {
                    method: 'POST',
                    body: formData
                });

                const result = await response.json();
                
                if (result.success) {
                    alert(result.message);
                    loadSentences(); // Reload the table
                } else {
                    alert('Error: ' + result.message);
                }
            } catch (error) {
                alert('Error: ' + error.message);
            }
        }

        // Format date for display
        function formatDate(dateString) {
            if (!dateString) return '-';
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        }
    },

    destroy() {
        console.log("SentenceTracking destroyed");
    }
};