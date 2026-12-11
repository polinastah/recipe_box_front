import Cropper from 'cropperjs';
import 'cropperjs/dist/cropper.css';

let cropper = null;

export function openCropper(imageFile, aspectRatio, onCropCallback) {
    let modal = document.getElementById('cropper-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'cropper-modal';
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
                    <button id="cropper-cancel" style="padding: 10px 20px; border: none; background: #ccc; border-radius: 8px; cursor: pointer;">Отмена</button>
                    <button id="cropper-save" style="padding: 10px 20px; border: none; background: #E8613C; color: white; border-radius: 8px; cursor: pointer;">Сохранить</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    const image = modal.querySelector('#cropper-image');
    const reader = new FileReader();
    
    reader.onload = (e) => {
        image.src = e.target.result;
        modal.style.display = 'flex';

        if (cropper) {
            cropper.destroy();
        }
        
        // Инициализируем кроппер с переданным соотношением сторон
        cropper = new Cropper(image, {
            aspectRatio: aspectRatio, // <--- Используем переданный параметр!
            viewMode: 1,
            dragMode: 'move',
            autoCropArea: 0.8,
            background: true, // Показываем фон (тень)
            
            // ВОТ ЭТО ДЕЛАЕТ ОБЛАСТЬ ОБРЕЗКИ КРУГЛОЙ (для аватарки)
            // Если aspectRatio = 1, то это будет круг. Если 16/9, то скругление будет минимальным (прямоугольник).
            // В Cropper.js нет встроенного параметра для круглой обрезки, 
            // поэтому мы скругляем через CSS для контейнера .cropper-view-box
            ready() {
                if (aspectRatio === 1) {
                    const viewBox = document.querySelector('.cropper-view-box');
                    if (viewBox) {
                        viewBox.style.borderRadius = '50%';
                    }
                }
            }
        });
    };
    reader.readAsDataURL(imageFile);

    const saveBtn = modal.querySelector('#cropper-save');
    const cancelBtn = modal.querySelector('#cropper-cancel');

    saveBtn.onclick = () => {
        if (!cropper) return;
        const canvas = cropper.getCroppedCanvas({
            width: aspectRatio === 1 ? 400 : 800,
            height: aspectRatio === 1 ? 400 : 450,
        });

        canvas.toBlob((blob) => {
            modal.style.display = 'none';
            onCropCallback(blob);
        }, 'image/jpeg', 0.9);
    };

    cancelBtn.onclick = () => {
        modal.style.display = 'none';
        if (cropper) cropper.destroy();
    };
}