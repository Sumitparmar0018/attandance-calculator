let subjects = JSON.parse(localStorage.getItem('attendance_subjects')) || [
    { id: Date.now(), name: 'Mathematics', total: '', attended: '' }
];

function saveAndRender() {
    localStorage.setItem('attendance_subjects', JSON.stringify(subjects));
    renderSubjects();
    calculateOverall();
}

function addSubject() {
    subjects.push({ id: Date.now(), name: `New Subject`, total: '', attended: '' });
    saveAndRender();
}

function removeSubject(id) {
    if(subjects.length > 1) {
        subjects = subjects.filter(s => s.id !== id);
        saveAndRender();
    }
}

function updateVal(id, field, value) {
    const sub = subjects.find(s => s.id === id);
    sub[field] = value;
    localStorage.setItem('attendance_subjects', JSON.stringify(subjects));
    calculateOverall();
    updateCardUI(id);
}

function renderSubjects() {
    const list = document.getElementById('subjectsList');
    list.innerHTML = '';
    subjects.forEach(sub => {
        const div = document.createElement('div');
        div.className = 'subject-card';
        div.innerHTML = `
            <div class="card-header">
                <input type="text" class="subject-name" value="${sub.name}" oninput="updateVal(${sub.id}, 'name', this.value)">
                <button onclick="removeSubject(${sub.id})" style="border:none; background:none; cursor:pointer; color:#cbd5e1;">✕</button>
            </div>
            <div class="input-row">
                <div class="input-group">
                    <label>Total Classes</label>
                    <input type="number" value="${sub.total}" placeholder="0" oninput="updateVal(${sub.id}, 'total', this.value)">
                </div>
                <div class="input-group">
                    <label>Attended</label>
                    <input type="number" value="${sub.attended}" placeholder="0" oninput="updateVal(${sub.id}, 'attended', this.value)">
                </div>
            </div>
            <div id="res-${sub.id}" class="badge">Enter values...</div>
        `;
        list.appendChild(div);
        updateCardUI(sub.id);
    });
    lucide.createIcons();
}

function updateCardUI(id) {
    const sub = subjects.find(s => s.id === id);
    const target = document.getElementById('targetPerc').value || 75;
    const resDiv = document.getElementById(`res-${id}`);
    if(!resDiv) return;

    const t = parseInt(sub.total);
    const a = parseInt(sub.attended);

    if (isNaN(t) || isNaN(a) || t === 0) {
        resDiv.innerText = "Awaiting data...";
        resDiv.className = "badge";
        return;
    }

    const perc = (a / t) * 100;
    if (perc < target) {
        const needed = Math.ceil((target * t - 100 * a) / (100 - target));
        resDiv.innerText = `${perc.toFixed(1)}% • Need ${needed} more classes`;
        resDiv.className = "badge warning";
    } else {
        const canMiss = Math.floor((100 * a) / target - t);
        resDiv.innerText = `${perc.toFixed(1)}% • Can miss ${canMiss} classes`;
        resDiv.className = "badge safe";
    }
}

function calculateOverall() {
    const target = document.getElementById('targetPerc').value || 75;
    let tAll = 0, aAll = 0;
    subjects.forEach(s => {
        if(s.total && s.attended) {
            tAll += parseInt(s.total);
            aAll += parseInt(s.attended);
        }
    });

    const val = tAll > 0 ? (aAll / tAll) * 100 : 0;
    document.getElementById('overallValue').innerText = val.toFixed(1) + '%';
    
    const msg = document.getElementById('overallMessage');
    const hero = document.getElementById('overallStats');

    if(val >= target) {
        msg.innerText = "You're in the safe zone! 🎉";
        msg.style.color = "var(--success)";
        hero.style.borderLeft = "8px solid var(--success)";
    } else {
        msg.innerText = "Keep attending to reach your goal! 📈";
        msg.style.color = "var(--danger)";
        hero.style.borderLeft = "8px solid var(--danger)";
    }
}

// Start
renderSubjects();