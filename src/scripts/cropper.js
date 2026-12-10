import Cropper from 'cropperjs';
import 'cropperjs/dist/cropper.css';

let cropper = null;

export function openCropper(imageFile, onCropCallback) {
    // 1. Создаем модальное окно, если его еще нет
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
                <div style="max-height: 400px; overflow: hidden;">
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

    // 2. Загружаем картинку в модалку
    const image = modal.querySelector('#cropper-image');
    const reader = new FileReader();
    
    reader.onload = (e) => {
        image.src = e.target.result;
        modal.style.display = 'flex';

        // Инициализируем кроппер
        if (cropper) {
            cropper.destroy();
        }
        cropper = new Cropper(image, {
            aspectRatio: 1, // Квадрат (для аватарки). Для рецепта можно поменять на 16/9
            viewMode: 1,
            dragMode: 'move',
            autoCropArea: 0.8,
            background: false,
        });
    };
    reader.readAsDataURL(imageFile);

    // 3. Обработка кнопок
    const saveBtn = modal.querySelector('#cropper-save');
    const cancelBtn = modal.querySelector('#cropper-cancel');

    saveBtn.onclick = () => {
        if (!cropper) return;
        // Получаем обрезанный холст
        const canvas = cropper.getCroppedCanvas({
            width: 400, // Размер итоговой картинки (можно менять)
            height: 400,
        });

        // Превращаем в Blob (файл) и вызываем коллбэк
        canvas.toBlob((blob) => {
            modal.style.display = 'none';
            onCropCallback(blob); // Передаем обрезанный файл обратно в скрипт загрузки
        }, 'image/jpeg', 0.9);
    };

    cancelBtn.onclick = () => {
        modal.style.display = 'none';
        if (cropper) cropper.destroy();
    };
}