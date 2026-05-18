/**
 * MGRS Tactical Map - Custom Map Image Overlay Loader
 * 外部の作戦地図画像（TFW位置情報付き）をマップへ動的に紐付ける新プログラム
 */

// 1. 上富良野データの範囲計算（TFWファイルから算出された正確な緯度経度）
// [北西端の座標(緯度, 経度), 南東端の座標(緯度, 経度)]
const kamifuranoBounds = [
    [43.50000, 142.37500], // 北西（左上）
    [43.41666, 142.50000]  // 南東（右下）
];

// 2. Leafletの画像重ね合わせオブジェクトを作成
// ※TIFはブラウザ表示できないため、JPGまたはPNGに変換した画像名を指定します
const kamifuranoOverlay = L.imageOverlay('kamifurano1.jpg', kamifuranoBounds, {
    opacity: 0.85,       // 地図の下の地形（透過度85%）
    interactive: false   // 画像のせいでマップのクリックが邪魔されないようにする
});

let isKamifuranoLayerOn = false;

/**
 * 上富良野(その1)地図の表示/非表示を切り替える独立関数
 */
function toggleKamifuranoMap() {
    const btn = document.getElementById('btn_map_custom1');
    
    if (isKamifuranoLayerOn) {
        // すでに表示されている場合はマップから削除
        if (window.map) map.removeLayer(kamifuranoOverlay);
        if (btn) btn.classList.remove('active');
        isKamifuranoLayerOn = false;
    } else {
        // 非表示の場合はマップに重ね合わせ、カメラを自動ジャンプ
        if (window.map) {
            kamifuranoOverlay.addTo(map);
            // 画像がぴったり収まる位置にカメラを移動
            map.fitBounds(kamifuranoBounds);
        }
        if (btn) btn.classList.add('active');
        isKamifuranoLayerOn = true;
        
        // サイドメニューを自動で閉じる（メインの関数を安全に呼び出し）
        if (typeof closeMenu === 'function') closeMenu();
    }
}

/**
 * 既存のHTMLを改造せず、メニュー内に「切り替えボタン」を自動で動的増設する処理
 */
window.addEventListener('DOMContentLoaded', () => {
    // マップ表示セクションの入力エリア（menu-inner-padding）を取得
    const mapDisplayPanel = document.querySelector('#cat_map_display .menu-inner-padding');
    
    if (mapDisplayPanel) {
        // 新しいボタンのHTML構造を作成
        const label = document.createElement('label');
        label.style.cssText = "font-size:0.85em; font-weight:bold; color:#00d2d3; margin-top:12px; display:block;";
        label.innerText = "■ 自作画像レイヤー";

        const button = document.createElement('button');
        button.className = "btn-map";
        button.id = "btn_map_custom1";
        button.style.cssText = "width: 100%; margin-top: 6px;";
        button.innerText = "上富良野(その1) ON/OFF";
        
        // ボタンが押されたらこのプログラム内の関数が動くように紐付け
        button.onclick = toggleKamifuranoMap;

        // 既存のメニューの一番下に差し込む
        mapDisplayPanel.appendChild(label);
        mapDisplayPanel.appendChild(button);
    }
});
