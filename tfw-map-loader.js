/**
 * MGRS Tactical Map - TFW Automated Overlay Loader
 * JPGとTFWファイルを自動解析してマップに重ね合わせる新プログラム
 */

// 設定：読み込む画像とTFWのベース名、および画像のピクセルサイズ
// ※お使いの「上富良野（その1）.tif」の縦横ピクセル数を正確に入力すると精度が上がります
const customMapConfig = {
    baseName: 'kamifurano1', // ファイル名（拡張子なし）
    imageWidth: 2000,        // 画像の横幅（ピクセル数）※実際の画像に合わせて調整してください
    imageHeight: 2000        // 画像の縦幅（ピクセル数）※実際の画像に合わせて調整してください
};

let customImageOverlay = null;
let isCustomMapOn = false;

/**
 * TFWファイルを非同期で読み込んで Leaflet用の緯度経度（Bounds）を計算する関数
 */
async function loadTfwAndCreateOverlay() {
    try {
        // 1. TFWファイルをテキストとして読み込む
        const response = await fetch(`${customMapConfig.baseName}.tfw`);
        if (!response.ok) {
            throw new Error('TFWファイルの読み込みに失敗しました。ファイル名を確認してください。');
        }
        const text = await response.text();
        
        // 2. 行ごとに分割して数値を抽出
        // TFWの構造: 
        // [0]: X方向のピクセルサイズ(経度幅)
        // [1]: Y方向の回転係数
        // [2]: X方向の回転係数
        // [3]: Y方向のピクセルサイズ(緯度幅・通常は負の値)
        // [4]: 左上（北西）ピクセルの中心のX座標（経度）
        // [5]: 左上（北西）ピクセルの中心のY座標（緯度）
        const lines = text.trim().split(/\r?\n/).map(line => parseFloat(line.trim()));
        
        if (lines.length < 6 || lines.some(isNaN)) {
            throw new Error('TFWファイルのフォーマットが正しくありません。');
        }

        const deltaX = lines[0];
        const deltaY = lines[3];
        const originX = lines[4];
        const originY = lines[5];

        // 3. 画像のピクセルサイズから、右下（南東）端の座標を計算
        const west = originX;
        const north = originY;
        const east = originX + (deltaX * customMapConfig.imageWidth);
        const south = originY + (deltaY * customMapConfig.imageHeight);

        // 4. Leaflet用の境界座標を設定 [[北端, 西端], [南端, 東端]]
        const bounds = [[north, west], [south, east]];

        // 5. 画像オーバーレイオブジェクトを作成
        customImageOverlay = L.imageOverlay(`${customMapConfig.baseName}.jpg`, bounds, {
            opacity: 0.85,
            interactive: false
        });

        return bounds;

    } catch (error) {
        console.error('自作マップ読み込みエラー:', error);
        alert(`自作マップの読み込みに失敗しました:\n${error.message}`);
        return null;
    }
}

/**
 * ボタンが押されたときに表示/非表示を切り替える関数
 */
async function toggleTfwMap() {
    const btn = document.getElementById('btn_map_custom_tfw');
    
    // まだオーバーレイが作られていない場合は読み込みを開始
    if (!customImageOverlay) {
        const bounds = await loadTfwAndCreateOverlay();
        if (!bounds) return; // 読み込み失敗時は中断
    }

    if (isCustomMapOn) {
        if (window.map) map.removeLayer(customImageOverlay);
        if (btn) btn.classList.remove('active');
        isCustomMapOn = false;
    } else {
        if (window.map) {
            customImageOverlay.addTo(map);
            // 画像のデータが示す範囲へマップのカメラを自動ジャンプ
            map.fitBounds(customImageOverlay.getBounds());
        }
        if (btn) btn.classList.add('active');
        isCustomMapOn = true;
        
        // メニューを閉じる
        if (typeof closeMenu === 'function') closeMenu();
    }
}

/**
 * 既存のメニュー内に「TFW連動地図ボタン」を自動で動的増設する処理
 */
window.addEventListener('DOMContentLoaded', () => {
    const mapDisplayPanel = document.querySelector('#cat_map_display .menu-inner-padding');
    
    if (mapDisplayPanel) {
        const label = document.createElement('label');
        label.style.cssText = "font-size:0.85em; font-weight:bold; color:#00d2d3; margin-top:12px; display:block;";
        label.innerText = "■ TFW連動画像レイヤー";

        const button = document.createElement('button');
        button.className = "btn-map";
        button.id = "btn_map_custom_tfw";
        button.style.cssText = "width: 100%; margin-top: 6px;";
        button.innerText = "上富良野 (TFW自動配置) ON/OFF";
        
        button.onclick = toggleTfwMap;

        mapDisplayPanel.appendChild(label);
        mapDisplayPanel.appendChild(button);
    }
});
