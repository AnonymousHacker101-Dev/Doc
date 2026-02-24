let vault = [];
const KEY = "salarKingVault";

function initTailwind() {
    // Tailwind already loaded via CDN
}

function loadVault() {
    const saved = localStorage.getItem(KEY);
    vault = saved ? JSON.parse(saved) : [];
    renderVault();
}

function saveVault() {
    localStorage.setItem(KEY, JSON.stringify(vault));
    renderVault();
}

function renderVault() {
    const container = document.getElementById("items");
    const countEl = document.getElementById("count");
    const emptyEl = document.getElementById("empty");
    
    countEl.textContent = `(${vault.length})`;
    container.innerHTML = "";

    if (vault.length === 0) {
        emptyEl.classList.remove("hidden");
        return;
    }
    emptyEl.classList.add("hidden");

    vault.forEach(item => {
        const div = document.createElement("div");
        div.className = `card bg-zinc-900 border border-zinc-700 rounded-3xl p-7 relative overflow-hidden`;

        let inner = "";

        if (item.type === "link") {
            inner = `
                <div class="flex gap-5">
                    <div class="text-5xl">🔗</div>
                    <div class="flex-1 min-w-0">
                        <p class="font-semibold text-lg truncate">${item.title}</p>
                        <a href="\( {item.url}" target="_blank" class="text-violet-400 hover:text-violet-300 break-all text-sm mt-1 block"> \){item.url}</a>
                        <p class="text-xs text-zinc-500 mt-6">${new Date(item.ts).toLocaleString()}</p>
                    </div>
                </div>
                <button onclick="deleteItem(${item.id});event.stopImmediatePropagation()" 
                        class="absolute top-6 right-6 text-zinc-400 hover:text-red-400 text-2xl">×</button>
            `;
        } else if (item.type === "note") {
            const preview = item.content.length > 140 ? item.content.substring(0, 140) + "..." : item.content;
            inner = `
                <div onclick="viewNote(${item.id})" class="cursor-pointer">
                    <div class="flex gap-4 items-center">
                        <div class="text-5xl">📝</div>
                        <div class="font-semibold text-lg">${item.title}</div>
                    </div>
                    <p class="text-zinc-400 mt-5 text-sm leading-relaxed line-clamp-4">${preview}</p>
                    <p class="text-xs text-zinc-500 mt-6">${new Date(item.ts).toLocaleString()}</p>
                </div>
                <button onclick="deleteItem(${item.id});event.stopImmediatePropagation()" 
                        class="absolute top-6 right-6 text-zinc-400 hover:text-red-400 text-2xl">×</button>
            `;
        } else if (item.type === "file") {
            const kb = (item.size / 1024).toFixed(1);
            inner = `
                <div class="flex gap-5 items-start">
                    <div class="text-5xl">📄</div>
                    <div class="flex-1 min-w-0">
                        <p class="font-semibold truncate">${item.name}</p>
                        <p class="text-xs text-zinc-500">${kb} KB • ${item.mime || "binary"}</p>
                        <a href="\( {item.data}" download=" \){item.name}" 
                           class="mt-6 inline-flex items-center gap-2 text-emerald-400 hover:text-emerald-300 font-medium">
                            ⬇️ Download file
                        </a>
                    </div>
                </div>
                <button onclick="deleteItem(${item.id});event.stopImmediatePropagation()" 
                        class="absolute top-6 right-6 text-zinc-400 hover:text-red-400 text-2xl">×</button>
            `;
        }

        div.innerHTML = inner;
        container.appendChild(div);
    });
}

function addLink() {
    let url = document.getElementById("link-url").value.trim();
    if (!url) return alert("Enter a link");
    if (!url.startsWith("http")) url = "https://" + url;
    const title = document.getElementById("link-title").value.trim() || new URL(url).hostname;

    vault.unshift({
        id: Date.now(),
        type: "link",
        title: title,
        url: url,
        ts: Date.now()
    });
    saveVault();
    document.getElementById("link-title").value = "";
    document.getElementById("link-url").value = "";
}

function addNote() {
    const title = document.getElementById("note-title").value.trim() || "Untitled";
    const content = document.getElementById("note-content").value.trim();
    if (!content) return;

    vault.unshift({
        id: Date.now(),
        type: "note",
        title: title,
        content: content,
        ts: Date.now()
    });
    saveVault();
    document.getElementById("note-title").value = "";
    document.getElementById("note-content").value = "";
}

function handleFile(input) {
    const file = input.files[0];
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) {
        alert("File too big (max \~6 MB recommended for localStorage)");
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        vault.unshift({
            id: Date.now(),
            type: "file",
            name: file.name,
            size: file.size,
            mime: file.type,
            data: e.target.result,
            ts: Date.now()
        });
        saveVault();
        document.getElementById("file-status").textContent = `✓ Added ${file.name}`;
        setTimeout(() => document.getElementById("file-status").textContent = "", 2500);
    };
    reader.readAsDataURL(file);
}

// Drag & drop
function setupDropzone() {
    const dz = document.getElementById("dropzone");
    dz.addEventListener("dragover", e => {
        e.preventDefault();
        dz.classList.add("dragover");
    });
    dz.addEventListener("dragleave", () => dz.classList.remove("dragover"));
    dz.addEventListener("drop", e => {
        e.preventDefault();
        dz.classList.remove("dragover");
        const file = e.dataTransfer.files[0];
        if (file) {
            const dt = new DataTransfer();
            dt.items.add(file);
            document.getElementById("file-input").files = dt.files;
            handleFile(document.getElementById("file-input"));
        }
    });
}

function viewNote(id) {
    const note = vault.find(i => i.id === id);
    if (!note) return;
    document.getElementById("viewer-title").textContent = note.title;
    document.getElementById("viewer-content").textContent = note.content;
    document.getElementById("note-viewer").classList.remove("hidden");
    document.getElementById("note-viewer").classList.add("flex");
}

function closeNoteViewer() {
    const modal = document.getElementById("note-viewer");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
}

function deleteItem(id) {
    if (!confirm("Delete this item?")) return;
    vault = vault.filter(i => i.id !== id);
    saveVault();
}

function exportData() {
    if (vault.length === 0) return alert("Vault is empty");
    const json = JSON.stringify(vault, null, 2);
    const blob = new Blob([json], {type: "application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `salar-vault-backup-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function importData(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(ev) {
        try {
            const imported = JSON.parse(ev.target.result);
            if (!Array.isArray(imported)) throw "";
            if (confirm(`Import ${imported.length} items? Current vault will be replaced.`)) {
                vault = imported;
                saveVault();
            }
        } catch {
            alert("Invalid backup file");
        }
    };
    reader.readAsText(file);
    e.target.value = ""; // reset input
}

function clearAll() {
    if (confirm("NUKE ENTIRE VAULT? This cannot be undone.")) {
        vault = [];
        saveVault();
    }
}

function closeModal() {
    document.getElementById("welcome-modal").style.display = "none";
}

// Init
window.onload = () => {
    initTailwind();
    loadVault();
    setupDropzone();
    // Show popup every load as requested
    document.getElementById("welcome-modal").style.display = "flex";
};
