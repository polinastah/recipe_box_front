import { onLanguageChange, t } from "./i18n.js";

let cropper = null;
let cropperAssetsPromise = null;

function loadCropperAssets() {
    if (window.Cropper) return Promise.resolve(true);
    if (cropperAssetsPromise) return cropperAssetsPromise;

    cropperAssetsPromise = new Promise((resolve) => {
        if (!document.getElementById("cropperjs-css")) {
            const link = document.createElement("link");
            link.id = "cropperjs-css";
            link.rel = "stylesheet";
            link.href = "https://cdn.jsdelivr.net/npm/cropperjs@1.6.2/dist/cropper.min.css";
            document.head.appendChild(link);
        }

        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/cropperjs@1.6.2/dist/cropper.min.js";
        script.onload = () => resolve(Boolean(window.Cropper));
        script.onerror = () => resolve(false);
        document.head.appendChild(script);
    });

    return cropperAssetsPromise;
}

function syncCropperButtons(modal) {
    if (!modal) return;
    const cancelBtn = modal.querySelector("#cropper-cancel");
    const saveBtn = modal.querySelector("#cropper-save");
    if (cancelBtn) cancelBtn.textContent = t("common.cancel");
    if (saveBtn) saveBtn.textContent = t("common.save");
}

onLanguageChange(() => {
    syncCropperButtons(document.getElementById("cropper-modal"));
});

export async function openCropper(imageFile, aspectRatio, onCropCallback) {
    const loaded = await loadCropperAssets();
    if (!loaded || !window.Cropper) {
        onCropCallback(imageFile);
        return;
    }

    let modal = document.getElementById("cropper-modal");
    if (!modal) {
        modal = document.createElement("div");
        modal.id = "cropper-modal";
        modal.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.8); z-index: 10000;
            display: flex; flex-direction: column; align-items: center; justify-content: center;
        `;

        modal.innerHTML = `
            <div style="background: #fff; padding: 20px; border-radius: 12px; width: 90%; max-width: 600px;">
                <div style="max-height: 400px; overflow: hidden; display: flex; justify-content: center;">
                    <img id="cropper-image" src="" style="max-width: 100%; display: block;" />
                </div>
                <div style="display: flex; gap: 10px; margin-top: 20px; justify-content: flex-end;">
                    <button type="button" id="cropper-cancel" style="padding: 10px 20px; border: none; background: #ccc; border-radius: 8px; cursor: pointer;">${t("common.cancel")}</button>
                    <button type="button" id="cropper-save" style="padding: 10px 20px; border: none; background: #E8613C; color: white; border-radius: 8px; cursor: pointer;">${t("common.save")}</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    syncCropperButtons(modal);

    const image = modal.querySelector("#cropper-image");
    const reader = new FileReader();

    reader.onload = (e) => {
        image.src = e.target.result;
        modal.style.display = "flex";

        if (cropper) {
            cropper.destroy();
        }

        cropper = new window.Cropper(image, {
            aspectRatio: aspectRatio,
            viewMode: 1,
            dragMode: "move",
            autoCropArea: 0.8,
            background: true,
            ready() {
                if (aspectRatio === 1) {
                    const viewBox = document.querySelector(".cropper-view-box");
                    if (viewBox) {
                        viewBox.style.borderRadius = "50%";
                    }
                }
            },
        });
    };
    reader.readAsDataURL(imageFile);

    const saveBtn = modal.querySelector("#cropper-save");
    const cancelBtn = modal.querySelector("#cropper-cancel");

    saveBtn.onclick = () => {
        if (!cropper) return;
        const canvas = cropper.getCroppedCanvas({
            width: aspectRatio === 1 ? 400 : 800,
            height: aspectRatio === 1 ? 400 : 450,
        });

        canvas.toBlob(
            (blob) => {
                modal.style.display = "none";
                onCropCallback(blob);
            },
            "image/jpeg",
            0.9
        );
    };

    cancelBtn.onclick = () => {
        modal.style.display = "none";
        if (cropper) cropper.destroy();
    };
}