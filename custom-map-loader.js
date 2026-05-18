/**
 * MGRS Tactical Map - Custom Map Loader (Kamifurano Edition - Integrated Layer)
 * 「その1」と「その2」の画像を1つのボタンで同時にON/OFFし、ズーム変更もしない修正版
 */

// 1. 各データの範囲設定（TFWファイルから算出された正確な緯度経度）
const kamifuranoMaps = [
    {
        image: 'kamifurano1.jpg',
        bounds: [
            [43.50000, 142.37500], // 北西（左上）
            [43.41666, 142.50000]  // 南東（右下）
        ],
        overlay: null
    },
    {
        image: 'kamifurano2.jpg',
        bounds: [
            [43.50000, 142.50000], // 北西（左上）
            [43.41666, 142.62500]  // 南東（右下）
        ],
        overlay: null
    }
];

// 一括管理用のステート（状態）
let isKamifuranoLayerOn = false;
const combinedBtnId = 'btn_map_kamifurano_all';

/**
 * 「その1」「その2」の2枚の地図を同時にON/OFFする関数（カメラ移動なし）
 */
function toggleCombinedKamifuranoMap() {
    const btn = document.getElementById(combinedBtnId);
    if (!window.map) return;

    if (isKamifuranoLayerOn) {
        // 【OFFにする処理】
        kamifuranoMaps.forEach(mapData => {
            if (mapData.overlay) {
                map.removeLayer(mapData.overlay);
            }
        });
        if (btn) btn.classList.remove('active');
        isKamifuranoLayerOn = false;
    } else {
        // 【ONにする処理】
        kamifuranoMaps.forEach(mapData => {
            // Leafletオブジェクトが未作成の場合はここで生成（遅延ロード）
            if (!mapData.overlay) {
                mapData.overlay = L.imageOverlay(mapData.image, mapData.bounds, {
                    opacity: 0.85,       // 地図の下の地形（透過度85%）
                    interactive: false   // マップのクリック操作を邪魔しない
                });
            }
            // マップに追加
            mapData.overlay.addTo(map);
        });

        if (btn) btn.classList.add('active');
        isKamifuranoLayerOn = true;
        
        // ★ 修正ポイント: map.fitBounds() を削除したため、
        // ボタンを押しても現在の拡大状態（位置・ズーム）が勝手に変わらなくなりました。

        // サイドメニューを自動で閉じる
        if (typeof closeMenu === 'function') closeMenu();
    }
}

/**
 * 既存のHTMLを改造せず、メニュー内に「一括切り替えボタン」を1つ動的増設する処理
 */
window.addEventListener('DOMContentLoaded', () => {
    // マップ表示セクションの入力エリア（menu-inner-padding）を取得
    const mapDisplayPanel = document.querySelector('#cat_map_display .menu-inner-padding');
    
    if (mapDisplayPanel) {
        // タイトルラベルを作成
        const label = document.createElement('label');
        label.style.cssText = "font-size:0.85em; font-weight:bold; color:#00d2d3; margin-top:12px; display:block;";
        label.innerText = "■ 自作画像レイヤー";
        mapDisplayPanel.appendChild(label);

        // ボタンのコンテナを作成
        const btnSelector = document.createElement('div');
        btnSelector.className = "map-selector";
        btnSelector.style.cssText = "margin-top: 8px;";
        mapDisplayPanel.appendChild(btnSelector);

        // ボタンの行を作成
        const btnRow = document.createElement('div');
        btnRow.className = "map-btn-row";
        btnSelector.appendChild(btnRow);

        // 統合された1つのボタンを生成
        const button = document.createElement('button');
        button.className = "btn-map";
        button.id = combinedBtnId;
        button.innerText = "上富良野演習場 (一括表示) ON/OFF";
        
        // クリック時に一括処理関数を呼び出す
        button.onclick = toggleCombinedKamifuranoMap;
        
        btnRow.appendChild(button);
    }
});
