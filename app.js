// =========================
// 页面切换
// =========================

function showPage(id) {
    document.querySelectorAll(".page")
        .forEach(page => {
            page.classList.remove("active");
        });

    document.getElementById(id)
        .classList.add("active");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// =========================
// 评分数据
// =========================

const scores = {
    ors1: 5,
    ors2: 5,
    ors3: 5,
    ors4: 5,
    srs1: 5,
    srs2: 5,
    srs3: 5,
    srs4: 5
};

// =========================
// 初始化视觉线
// =========================

function createScale(element) {

    const key = element.dataset.scale;

    const track = document.createElement("div");
    track.className = "scale-track";

    const thumb = document.createElement("div");
    thumb.className = "scale-thumb";

    element.appendChild(track);
    element.appendChild(thumb);

    function updateThumb(value) {
        const percent = value * 10;
        thumb.style.left = percent + "%";

        const scoreEl =
            document.getElementById(key + "-score");

        if (scoreEl) {
            scoreEl.textContent = value.toFixed(1);
        }
    }

    updateThumb(scores[key]);

    function setValue(clientX) {
        const rect =
            element.getBoundingClientRect();

        let x =
            clientX - rect.left;

        x = Math.max(
            0,
            Math.min(
                rect.width,
                x
            )
        );

        const value =
            (x / rect.width) * 10;

        scores[key] =
            Number(value.toFixed(1));

        updateThumb(scores[key]);
    }

    element.addEventListener(
        "click",
        e => {
            setValue(e.clientX);
        }
    );

    let dragging = false;

    thumb.addEventListener(
        "pointerdown",
        e => {
            dragging = true;
            thumb.setPointerCapture(e.pointerId);
        }
    );

    thumb.addEventListener(
        "pointermove",
        e => {
            if (!dragging) return;
            setValue(e.clientX);
        }
    );

    thumb.addEventListener(
        "pointerup",
        () => {
            dragging = false;
        }
    );
}

// =========================
// 初始化全部量表
// =========================

document.querySelectorAll(".line-scale")
    .forEach(scale => {
        createScale(scale);
    });

// =========================
// ORS解释
// =========================

function getORSInterpretation(total) {
    if (total < 20) {
        return "当前困扰较明显。建议进一步关注情绪、压力、人际关系及功能状态。";
    }

    if (total < 25) {
        return "存在较大压力。建议持续观察近期状态变化。";
    }

    if (total < 33) {
        return "总体功能稳定。仍存在进一步改善空间。";
    }

    return "整体状态良好。目前生活功能与适应状态较稳定。";
}

// =========================
// SRS解释
// =========================

function getSRSInterpretation(total) {
    if (total < 36) {
        return "本次会谈可能存在尚未充分满足的部分。建议咨询师主动探索反馈。";
    }

    return "会谈联盟总体良好。来访体验总体积极。";
}

// =========================
// ORS结果生成
// =========================

function generateORSResults() {

    const orsTotal =
        scores.ors1 +
        scores.ors2 +
        scores.ors3 +
        scores.ors4;

    document.getElementById("r-ors1").textContent = scores.ors1.toFixed(1);
    document.getElementById("r-ors2").textContent = scores.ors2.toFixed(1);
    document.getElementById("r-ors3").textContent = scores.ors3.toFixed(1);
    document.getElementById("r-ors4").textContent = scores.ors4.toFixed(1);
    document.getElementById("ors-total").textContent = orsTotal.toFixed(1) + " / 40";

    document.getElementById("ors-interpretation").textContent = getORSInterpretation(orsTotal);

    document.getElementById("ors-report-date").textContent =
        "评估时间：" + new Date().toLocaleString("zh-CN");

    showPage("page-ors-result");
}

// =========================
// SRS结果生成
// =========================

function generateSRSResults() {

    const srsTotal =
        scores.srs1 +
        scores.srs2 +
        scores.srs3 +
        scores.srs4;

    document.getElementById("r-srs1").textContent = scores.srs1.toFixed(1);
    document.getElementById("r-srs2").textContent = scores.srs2.toFixed(1);
    document.getElementById("r-srs3").textContent = scores.srs3.toFixed(1);
    document.getElementById("r-srs4").textContent = scores.srs4.toFixed(1);
    document.getElementById("srs-total").textContent = srsTotal.toFixed(1) + " / 40";

    document.getElementById("srs-interpretation").textContent = getSRSInterpretation(srsTotal);

    document.getElementById("srs-report-date").textContent =
        "评估时间：" + new Date().toLocaleString("zh-CN");

    // SRS低分提醒
    const warning = document.getElementById("srs-warning");

    const lowDimension =
        scores.srs1 < 8 ||
        scores.srs2 < 8 ||
        scores.srs3 < 8 ||
        scores.srs4 < 8;

    if (lowDimension) {
        warning.style.display = "block";
        warning.innerHTML = "建议咨询师进一步了解：\n• 是否存在未被理解的部分\n• 是否有希望讨论但未讨论的话题\n• 当前咨询方式是否需要调整\n• 是否存在尚未表达的反馈";
    } else {
        warning.style.display = "none";
    }

    showPage("page-srs-result");
}

// =========================
// ORS PDF导出
// =========================

async function downloadORSPDF() {

    const content = document.getElementById("ors-pdf-content");

    const canvas = await html2canvas(content, { scale: 2 });

    const imgData = canvas.toDataURL("image/png");

    const { jsPDF } = window.jspdf;

    const pdf = new jsPDF("p", "mm", "a4");

    const width = 190;

    const height = canvas.height * width / canvas.width;

    pdf.addImage(imgData, "PNG", 10, 10, width, height);

    const today = new Date().toISOString().slice(0, 10);

    pdf.save("ORS_Report_" + today + ".pdf");
}

// =========================
// SRS PDF导出
// =========================

async function downloadSRSPDF() {

    const content = document.getElementById("srs-pdf-content");

    const canvas = await html2canvas(content, { scale: 2 });

    const imgData = canvas.toDataURL("image/png");

    const { jsPDF } = window.jspdf;

    const pdf = new jsPDF("p", "mm", "a4");

    const width = 190;

    const height = canvas.height * width / canvas.width;

    pdf.addImage(imgData, "PNG", 10, 10, width, height);

    const today = new Date().toISOString().slice(0, 10);

    pdf.save("SRS_Report_" + today + ".pdf");
}

// =========================
// 初始页面
// =========================

showPage("page-home");