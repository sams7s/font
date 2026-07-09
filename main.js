let activeTextColor = '#f1f5f9';
let fonts = [];

// تابعی برای پاک‌سازی اسم فونت جهت هماهنگی کامل با استاندارد وب
function sanitizeFontName(name) {
    // حذف پرانتزها، فاصله‌ها و کاراکترهای خاص برای نام‌گذاری امن در CSS
    return name.replace(/[^a-zA-Z0-9_-]/g, '_');
}

async function init() {
    try {
        const res = await fetch('fonts.json');
        fonts = await res.json();
        
        // لود موازی فونت‌ها با نام‌گذاری پاک‌سازی شده
        const fontPromises = fonts.map(async (font) => {
            try {
                const safeName = sanitizeFontName(font.name);
                // انکود کردن اسم فایل برای جلوگیری از خراب شدن آدرس با کاراکترهای خاص
                const safeFileUrl = encodeURIComponent(font.file); 
                
                const fontFace = new FontFace(safeName, `url(${safeFileUrl})`);
                const loadedFace = await fontFace.load();
                document.fonts.add(loadedFace);
                renderCard(font, safeName);
            } catch (e) {
                console.error(`خطا در لود فونت ${font.name}:`, e);
            }
        });
        
        await Promise.all(fontPromises);
    } catch (err) {
        console.error("خطا در دریافت لیست فونت‌ها:", err);
    }
    
    setupEvents();
}

function renderCard(font, safeName) {
    const grid = document.getElementById('fontGrid');
    const card = document.createElement('div');
    card.className = 'font-card';
    const currentText = document.getElementById('textInput').value || "متن";
    
    card.innerHTML = `
        <div style="font-size: 0.8rem; opacity: 0.5; margin-bottom: 5px;">${font.name}</div>
        <!-- استفاده از نام پاک‌سازی شده در فونت فمیلی -->
        <div class="preview-text" style="font-family: '${safeName}', sans-serif; color: ${activeTextColor}">
            ${currentText}
        </div>
        <div class="card-actions">
            <button class="action-btn download-font-btn" onclick="downloadFontFile('${font.file}', '${font.name}')">دانلود فایل فونت</button>
            <button class="action-btn export-btn" onclick="exportSingle('${safeName}', '${font.name}')">دانلود عکس فونت</button>
        </div>
    `;
    grid.appendChild(card);
}

function setupEvents() {
    const input = document.getElementById('textInput');
    input.addEventListener('input', () => {
        const val = input.value || "متن";
        document.querySelectorAll('.preview-text').forEach(p => {
            p.innerText = val;
        });
    });

    document.getElementById('btnWhiteText').addEventListener('click', () => {
        activeTextColor = '#ffffff';
        updatePreviewColors();
    });

    document.getElementById('btnBlackText').addEventListener('click', () => {
        activeTextColor = '#000000';
        updatePreviewColors();
    });
}

function updatePreviewColors() {
    document.querySelectorAll('.preview-text').forEach(p => {
        p.style.color = activeTextColor;
    });
}

// ارسال نام ایمن برای رندر و نام اصلی برای ذخیره فایل
function exportSingle(safeName, displayName) {
    const text = document.getElementById('textInput').value || "Mehrab Studio";
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const isTransparent = document.getElementById('transparentCheck').checked;

    ctx.font = `80px "${safeName}"`;
    const metrics = ctx.measureText(text);
    
    canvas.width = metrics.width + 120;
    canvas.height = 200;

    if (!isTransparent) {
        ctx.fillStyle = activeTextColor === '#000000' ? '#ffffff' : '#000000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.font = `80px "${safeName}"`;
    ctx.fillStyle = activeTextColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl'; 
    
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);

    const link = document.createElement('a');
    link.download = `${displayName}_Mehrab_PNG.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
}

function downloadFontFile(fileUrl, fontName) {
    const link = document.createElement('a');
    // انکود کردن آدرس فایل برای دانلود صحیح فایل‌های دارای اسپیس
    link.href = encodeURIComponent(fileUrl);
    const extension = fileUrl.split('.').pop();
    link.download = `${fontName}.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

init();
