//@name Lorebook_manager_v2_33
//@display-name 로어북 매니저
//@api 3.0
//@version 2.33.0

(async () => {
    const openLorebookManager = async () => {
        const hasPermission = await risuai.requestPluginPermission('db');
        await risuai.showContainer('fullscreen');

        const viewport = document.createElement('meta');
        viewport.name = "viewport";
        viewport.content = "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no";
        document.head.appendChild(viewport);

        document.body.innerHTML = `
            <style>
                :root { 
                    --bg: #FAFAFA; 
                    --bg-card: #FFFFFF; 
                    --text-primary: #0F0F0F; 
                    --text-secondary: #4A4A4A; 
                    --text-tertiary: #8A8A8A; 
                    --border: #ECECEC; 
                    --border-strong: #D4D4D4; 
                    --surface-hover: #F4F4F4; 
                    --accent-success: #15803D; 
                    --accent-success-soft: #DCFCE7; 
                    --accent-danger: #DC2626; 
                }
                body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background-color: var(--bg); color: var(--text-primary); display: flex; flex-direction: column; height: 100vh; overflow: hidden; }
                
                /* Navbar (기본 PC/태블릿) */
                .navbar { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border-bottom: 1px solid var(--border); flex-shrink: 0; gap: 15px; flex-wrap: wrap; background: var(--bg-card); }
                .nav-title { font-size: 1.1rem; font-weight: 700; white-space: nowrap; color: var(--text-primary); }
                .nav-tabs { display: flex; gap: 8px; flex: 1; justify-content: center; overflow-x: auto; white-space: nowrap; padding-bottom: 2px; }
                .nav-tabs::-webkit-scrollbar { display: none; }
                .nav-tabs button { background: transparent; border: 1px solid var(--border); color: var(--text-secondary); padding: 6px 14px; border-radius: 20px; cursor: pointer; transition: 0.2s; font-size: 0.9rem; white-space: nowrap; font-weight: 600; flex-shrink: 0; }
                .nav-tabs button:hover { background: var(--surface-hover); }
                .nav-tabs button.active { background: var(--text-primary); color: var(--bg-card); border-color: var(--text-primary); }
                .close-btn { background: transparent; border: 1px solid var(--border); border-radius: 8px; font-size: 1.2rem; cursor: pointer; color: var(--text-secondary); transition: 0.2s; width: 36px; height: 36px; padding: 0; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
                .close-btn:hover { background: var(--surface-hover); color: var(--text-primary); border-color: var(--border-strong); }

                /* Action Bar */
                .action-bar { display: flex; justify-content: space-between; align-items: center; padding: 10px 16px; background-color: var(--bg); border-bottom: 1px solid var(--border); flex-shrink: 0; gap: 10px; flex-wrap: wrap; }
                .search-input { padding: 8px 12px; border: 1px solid var(--border); border-radius: 6px; font-size: 0.9rem; flex: 1; max-width: 300px; min-width: 150px; background: var(--bg-card); color: var(--text-primary); transition: border-color 0.2s; }
                .search-input:focus { outline: none; border-color: var(--border-strong); }
                .action-buttons { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
                
                .select-all-wrap { display: flex; align-items: center; gap: 6px; padding-right: 12px; border-right: 1px solid var(--border-strong); }
                .select-all-wrap label { font-size: 0.85rem; font-weight: 600; cursor: pointer; color: var(--text-secondary); }
                .select-all-wrap input[type="checkbox"] { cursor: pointer; accent-color: var(--text-primary); width: 16px; height: 16px; }

                /* 삭제 버튼 */
                .btn-danger { background: var(--bg-card); color: var(--text-secondary); border: 1px solid var(--border) !important; font-weight: 600; padding: 6px 12px !important; font-size: 0.9rem !important; border-radius: 6px; cursor: pointer; transition: 0.2s; }
                .btn-danger:hover { color: var(--accent-danger); border-color: var(--accent-danger) !important; background: #FEF2F2; }

                /* 모바일 전용 UI 분기 (Grid 레이아웃 적용) */
                @media (max-width: 500px) {
                    /* 확실하게 1층(제목, X버튼), 2층(탭 버튼들)으로 구역을 나눔 */
                    .navbar { display: grid; grid-template-columns: 1fr auto; gap: 10px 14px; padding: 10px 14px; }
                    .nav-title { grid-column: 1; grid-row: 1; align-self: center; }
                    .close-btn { grid-column: 2; grid-row: 1; }
                    .nav-tabs { grid-column: 1 / span 2; grid-row: 2; justify-content: flex-start; width: 100%; box-sizing: border-box; } 
                    
                    .search-input { max-width: none; } 
                }

                .chip-bar { display: flex; gap: 8px; padding: 10px 16px; background: var(--bg); border-bottom: 1px solid var(--border); overflow-x: auto; white-space: nowrap; flex-shrink: 0; }
                .chip-bar::-webkit-scrollbar { display: none; }
                .chip { padding: 6px 14px; border: 1px solid var(--border); background: var(--bg-card); border-radius: 20px; font-size: 0.85rem; font-weight: 600; cursor: pointer; transition: 0.2s; color: var(--text-secondary); box-shadow: 0 1px 2px rgba(0,0,0,0.02); }
                .chip:hover { border-color: var(--border-strong); }
                .chip.active { background: var(--text-primary); color: var(--bg-card); border-color: var(--text-primary); }

                .content-area { flex: 1; overflow-y: auto; position: relative; padding: 16px; padding-bottom: 100px; -webkit-overflow-scrolling: touch; }
                
                /* 모던 카드 디자인 */
                .lore-card { border: 1px solid var(--border); border-radius: 12px; padding: 16px; margin-bottom: 12px; display: flex; align-items: center; gap: 12px; background: var(--bg-card); box-shadow: 0 1px 3px rgba(0,0,0,0.04); transition: transform 0.1s, box-shadow 0.1s; }
                .lore-card:hover { box-shadow: 0 4px 6px rgba(0,0,0,0.04); transform: translateY(-1px); border-color: var(--border-strong); }
                
                .folder-card { border-width: 1px; background: #FDFDFD; }
                .lore-card-left { display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0; }
                .lore-card-info { flex: 1; min-width: 0; }
                .lore-card-info h4 { margin: 0 0 6px 0; font-size: 1.05rem; font-weight: 600; color: var(--text-primary); display: flex; align-items: center; }
                .lore-card-info p { margin: 0; color: var(--text-secondary); font-size: 0.85rem; white-space: pre-wrap; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; line-height: 1.4; }
                .lore-card-icon { font-size: 1.5rem; flex-shrink: 0; line-height: 1; display: flex; align-items: center; justify-content: center; width: 32px; }
                
                .lore-checkbox { width: 18px !important; height: 18px !important; margin: 0; cursor: pointer; flex-shrink: 0; accent-color: var(--text-primary); }
                .lore-card-actions { display: flex; gap: 4px; align-items: center; flex-shrink: 0; }
                .lore-card-actions button { background: none; border: none; cursor: pointer; font-size: 1.1rem; padding: 6px; border-radius: 6px; transition: 0.2s; }
                .lore-card-actions button:hover { background: var(--surface-hover); }
                .module-card { cursor: pointer; }

                .date-group { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
                .date-group input { width: auto !important; flex: 1; min-width: 60px; }
                .date-group .date-label { font-size: 0.9rem; color: var(--text-secondary); flex-shrink: 0; }
                
                .fab { position: fixed; bottom: 25px; right: 25px; width: 56px; height: 56px; border-radius: 50%; background: var(--text-primary); color: var(--bg-card); font-size: 26px; border: none; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.15); z-index: 50; transition: transform 0.2s; display: flex; align-items: center; justify-content: center; }
                .fab:hover { transform: scale(1.05); }
                
                /* 모달 */
                .modal-overlay { display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.4); align-items: center; justify-content: center; z-index: 100; backdrop-filter: blur(2px); }
                .modal-content { position: relative; background: var(--bg-card); width: 92%; max-width: 500px; border-radius: 16px; padding: 24px 20px 20px 20px; display: flex; flex-direction: column; gap: 12px; max-height: 85vh; overflow-y: auto; box-shadow: 0 10px 25px rgba(0,0,0,0.1); }
                .modal-content input, .modal-content textarea, .modal-content select { width: 100%; padding: 10px; border: 1px solid var(--border); border-radius: 8px; box-sizing: border-box; font-family: inherit; font-size: 0.95rem; background: var(--bg); color: var(--text-primary); transition: border-color 0.2s; }
                .modal-content input:focus, .modal-content textarea:focus, .modal-content select:focus { outline: none; border-color: var(--text-secondary); background: var(--bg-card); }
                
                .modal-content textarea { height: 200px; resize: vertical; }
                .modal-content label { font-size: 0.85rem; font-weight: 600; color: var(--text-secondary); margin-bottom: -4px; display: block; }
                
                .modal-close-x { position: absolute; top: 16px; right: 16px; background: transparent; border: none; border-radius: 8px; font-size: 1.2rem; color: var(--text-tertiary); cursor: pointer; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; padding: 0; transition: 0.2s; }
                .modal-close-x:hover { color: var(--text-primary); background: var(--surface-hover); }

                .choice-btn { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 16px; background: var(--bg-card); border: 1px solid var(--border); border-radius: 10px; font-size: 1.05rem; font-weight: 600; cursor: pointer; transition: 0.2s; color: var(--text-primary); margin-bottom: 8px; box-shadow: 0 1px 2px rgba(0,0,0,0.02); }
                .choice-btn:hover { border-color: var(--border-strong); background: var(--surface-hover); transform: translateY(-1px); }

                .helper-bar { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 4px; }
                .helper-bar button { background: var(--bg-card); border: 1px solid var(--border); padding: 5px 8px; font-size: 0.8rem; border-radius: 6px; cursor: pointer; font-weight: 600; color: var(--text-secondary); transition: 0.2s; }
                .helper-bar button:hover { background: var(--surface-hover); color: var(--text-primary); border-color: var(--border-strong); }
                
                .modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 10px; }
                .modal-actions button { padding: 10px 18px; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; font-size: 0.95rem; transition: 0.2s; }
                .btn-cancel { background: var(--surface-hover); color: var(--text-secondary); }
                .btn-cancel:hover { background: var(--border); color: var(--text-primary); }
                .btn-save { background: var(--text-primary); color: var(--bg-card); }
                .btn-save:hover { opacity: 0.9; }
                
                .toggle-row { display: flex; align-items: center; gap: 8px; padding: 6px 0; }
                .toggle-row input { width: auto !important; transform: scale(1.2); margin: 0; cursor: pointer; accent-color: var(--text-primary); }
                .toggle-row label { margin-bottom: 0 !important; cursor: pointer; font-size: 0.95rem !important; color: var(--text-primary) !important; font-weight: 500 !important; }
                
                .macro-group-container { border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); padding: 16px 0; margin: 8px 0; }
            </style>

            <div class="navbar">
                <div class="nav-title">Lorebook Manager</div>
                <div class="nav-tabs">
                    <button class="tab-btn active" data-target="view-list" data-mode="character">👤 캐릭터</button>
                    <button class="tab-btn" data-target="view-list" data-mode="chat">💬 채팅</button>
                    <button class="tab-btn" data-target="view-list" data-mode="global">🌍 글로벌</button>
                </div>
                <button class="close-btn" id="close-plugin">✕</button>
            </div>

            <div class="action-bar" id="action-bar">
                <input type="text" id="search-input" class="search-input" placeholder="🔍 검색">
                <div class="action-buttons">
                    <div class="select-all-wrap">
                        <input type="checkbox" id="select-all-btn">
                        <label for="select-all-btn">전체선택</label>
                    </div>
                    <button id="btn-mass-delete" class="btn-danger">🗑️ 삭제</button>
                </div>
            </div>

            <div class="chip-bar" id="folder-chip-bar" style="display: none;"></div>

            <div class="content-area">
                <div id="view-list" class="tab-content active"></div>
            </div>

            <button class="fab" id="open-modal-btn">+</button>

            <div class="modal-overlay" id="choice-modal">
                <div class="modal-content" style="max-width: 320px;">
                    <button class="modal-close-x">✕</button>
                    <h3 style="margin-top: 5px; margin-bottom: 15px; text-align: center; color: var(--text-primary);">새 항목 추가</h3>
                    <button class="choice-btn" id="btn-choose-folder">📁 폴더 만들기</button>
                    <button class="choice-btn" id="btn-choose-lore">📖 로어북 만들기</button>
                </div>
            </div>

            <div class="modal-overlay" id="folder-modal">
                <div class="modal-content" style="max-width: 350px;">
                    <button class="modal-close-x">✕</button>
                    <h3 style="margin-top: 5px; margin-bottom: 10px; color: var(--text-primary);" id="folder-modal-title">폴더 만들기</h3>
                    
                    <label style="margin-top: 10px;">폴더 이름</label>
                    <input type="text" id="folder-modal-name" placeholder="폴더 이름 입력" style="margin-top: 8px;">
                    
                    <div class="toggle-row" style="margin-top: 10px;">
                        <input type="checkbox" id="folder-modal-active">
                        <label for="folder-modal-active">항상 활성화</label>
                    </div>

                    <div class="modal-actions" style="margin-top: 15px;">
                        <button class="btn-cancel">취소</button>
                        <button class="btn-save" id="save-folder-btn">생성</button>
                    </div>
                </div>
            </div>

            <div class="modal-overlay" id="editor-modal">
                <div class="modal-content">
                    <button class="modal-close-x">✕</button>
                    <h3 style="margin-top: 0; margin-bottom: 5px; color: var(--text-primary);" id="modal-title">새 로어북 작성</h3>
                    
                    <div id="folder-select-group">
                        <label>소속 폴더 선택</label>
                        <select id="lore-folder" style="margin-top: 8px;"><option value="">(선택 안 함)</option></select>
                    </div>

                    <div id="title-group" style="margin-top: 5px;">
                        <label id="title-label">로어북 제목</label>
                        <input type="text" id="lore-title" placeholder="목록 표시용 제목" style="margin-top: 8px;">
                    </div>
                    
                    <div id="order-group" style="margin-top: 5px;">
                        <label>배치 순서</label>
                        <input type="number" id="lore-order" value="100" style="margin-top: 8px;">
                    </div>

                    <div id="keyword-group" style="margin-top: 5px;">
                        <label>활성화 키 (쉼표 구분)</label>
                        <input type="text" id="lore-keyword" placeholder="발동 조건" style="margin-top: 8px;">
                    </div>

                    <div id="always-active-group" class="toggle-row" style="margin-top: 5px;">
                        <input type="checkbox" id="lore-always-active">
                        <label for="lore-always-active">항상 활성화</label>
                    </div>

                    <div id="memo-group" style="margin-top: 5px;">
                        <label>관리 메모 (플러그 전용)</label>
                        <input type="text" id="lore-memo" placeholder="관리용 정보" style="margin-top: 8px;">
                    </div>

                    <div class="macro-group-container">
                        <label style="margin-top: 0; margin-bottom: 10px;">날짜 및 매크로 삽입</label>
                        <div class="date-group" style="margin-bottom: 12px;">
                            <input type="number" id="time-y" placeholder="YYYY">
                            <span class="date-label">년</span>
                            <input type="number" id="time-m" placeholder="MM" min="1" max="12">
                            <span class="date-label">월</span>
                            <input type="number" id="time-d" placeholder="DD" min="1" max="31">
                            <span class="date-label">일</span>
                            <button id="btn-insert-date" style="padding: 8px 12px; background: var(--text-primary); color: var(--bg-card); border: none; border-radius: 6px; cursor: pointer; font-weight: 600; margin-left: 5px;">삽입</button>
                        </div>
                        <div class="helper-bar">
                            <button class="macro-btn" data-insert="#">#</button>
                            <button class="macro-btn" data-insert="<"><</button>
                            <button class="macro-btn" data-insert=">">></button>
                            <button class="macro-btn" data-insert="{{char}}">{{char}}</button>
                            <button class="macro-btn" data-insert="{{user}}">{{user}}</button>
                            <button class="macro-btn" data-insert="NPC">NPC</button>
                            <button class="macro-btn" data-insert="'s">'s</button>
                            <button class="macro-btn" data-insert="{{char}}'s additional information">캐 인포</button>
                            <button class="macro-btn" data-insert="{{user}}'s additional information">유저 인포</button>
                            <button class="macro-btn" data-insert="TMI">TMI</button>
                        </div>
                    </div>

                    <div id="content-group" style="margin-top: 5px;">
                        <textarea id="lore-content" placeholder="로어북 내용 입력..."></textarea>
                    </div>
                    
                    <div class="modal-actions">
                        <button class="btn-cancel">취소</button>
                        <button class="btn-save" id="save-lore-btn">저장</button>
                    </div>
                </div>
            </div>
        `;

        let currentEditState = { mode: 'add', source: 'character', index: -1, moduleId: null, isFolder: false };
        let currentViewFolder = ""; 
        let currentSearch = ""; 
        let currentViewModule = ""; 

        document.getElementById('close-plugin').addEventListener('click', async () => await risuai.hideContainer());

        const closeModals = () => {
            document.getElementById('choice-modal').style.display = 'none';
            document.getElementById('folder-modal').style.display = 'none';
            document.getElementById('editor-modal').style.display = 'none';
        };
        document.querySelectorAll('.modal-close-x, .btn-cancel').forEach(btn => {
            btn.addEventListener('click', closeModals);
        });

        document.getElementById('select-all-btn').addEventListener('change', (e) => {
            const isChecked = e.target.checked;
            document.querySelectorAll('.lore-checkbox').forEach(cb => cb.checked = isChecked);
        });

        document.getElementById('btn-insert-date').addEventListener('click', () => {
            const yRaw = document.getElementById('time-y').value.trim();
            const mRaw = document.getElementById('time-m').value.trim();
            const dRaw = document.getElementById('time-d').value.trim();
            const yStr = yRaw ? String(yRaw).padStart(4, '0').slice(-4) : '----';
            const mStr = mRaw ? String(mRaw).padStart(2, '0').slice(-2) : '--';
            const dStr = dRaw ? String(dRaw).padStart(2, '0').slice(-2) : '--';
            const dateStr = `[${yStr}-${mStr}-${dStr}] `;

            const textarea = document.getElementById('lore-content');
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            textarea.value = textarea.value.substring(0, start) + dateStr + textarea.value.substring(end);
            textarea.selectionStart = textarea.selectionEnd = start + dateStr.length;
            textarea.focus();
        });

        const setupMacros = (textareaId, containerClass) => {
            const textarea = document.getElementById(textareaId);
            const buttons = document.querySelectorAll(`${containerClass} .macro-btn`);
            buttons.forEach(btn => {
                btn.addEventListener('click', () => {
                    if(!textarea) return;
                    const insertText = btn.getAttribute('data-insert');
                    const start = textarea.selectionStart;
                    const end = textarea.selectionEnd;
                    textarea.value = textarea.value.substring(0, start) + insertText + textarea.value.substring(end);
                    textarea.selectionStart = textarea.selectionEnd = start + insertText.length;
                    textarea.focus();
                });
            });
        };
        setupMacros('lore-content', '#editor-modal');

        const getCharLorebookPath = (char) => {
            if (!char) return null;
            if (char.globalLore && Array.isArray(char.globalLore)) return char.globalLore;
            if (char.data?.character_book?.entries && Array.isArray(char.data.character_book.entries)) return char.data.character_book.entries;
            if (!char.data) char.data = {};
            if (!char.data.character_book) char.data.character_book = { name: char.name || 'Lorebook', entries: [] };
            if (!Array.isArray(char.data.character_book.entries)) char.data.character_book.entries = [];
            return char.data.character_book.entries;
        };

        // 채팅 로어북 데이터 경로 추출 함수 (localLore로 완벽 수정)
        const getChatLorebookPath = (chat) => {
            if (!chat) return null;
            // 배열이 없으면 새로 만들어줍니다.
            if (!Array.isArray(chat.localLore)) {
                chat.localLore = [];
            }
            return chat.localLore;
        };

        const updateFolderDropdown = (targetArray) => {
            const folderSelect = document.getElementById('lore-folder');
            folderSelect.innerHTML = '<option value="">(선택 안 함)</option>';
            if (!targetArray) return;
            targetArray.filter(l => l.mode === "folder").forEach(f => {
                const folderName = f.comment || f.name || "이름 없는 폴더";
                const folderId = f.key || "";
                if (folderId) {
                    const option = document.createElement('option');
                    option.value = folderId;
                    option.textContent = `📁 ${folderName}`;
                    folderSelect.appendChild(option);
                }
            });
        };

        const generateFolderObject = (folderName) => {
            const fId = 'folder:' + 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
                const r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
                return v.toString(16);
            });
            return {
                key: fId, secondkey: "", comment: folderName, name: folderName, content: "", mode: "folder", folder: "", alwaysActive: false, selective: false, insertorder: 100, bookVersion: 2, uid: Date.now() + Math.floor(Math.random() * 1000), id: Date.now() % 100000,
                keys: [], secondary_keys: [], exclude_keys: [], filter_keys: [], keyword: "", enabled: true, insertion_order: 100, case_sensitive: false, constant: false, position: "before_char",
                extensions: { position: "before_char", exclude_recursion: false, probability: 100, useProbability: true, depth: 4, selectiveLogic: 0, filterLogic: 0, displayIndex: 0 }
            };
        };

        const generateHybridLore = (titleStr, keywordString, memoStr, contentStr, folderStr, orderNum, isAlwaysActive) => {
            const keysArray = keywordString ? keywordString.split(',').map(k => k.trim()).filter(Boolean) : [];
            const displayName = titleStr || "새 로어북";
            return {
                key: keywordString || "", secondkey: "", comment: displayName, name: displayName, _plugin_memo: memoStr || "", mode: "normal", folder: folderStr || "", alwaysActive: isAlwaysActive || false, selective: false, insertorder: orderNum !== undefined ? orderNum : 100, bookVersion: 2,
                keys: keysArray, secondary_keys: [], exclude_keys: [], filter_keys: [], keyword: keywordString || "", content: contentStr || "", enabled: true, insertion_order: orderNum !== undefined ? orderNum : 50, case_sensitive: false, constant: isAlwaysActive || false, position: "before_char",
                extensions: { position: "before_char", exclude_recursion: false, probability: 100, useProbability: true, depth: 4, selectiveLogic: 0, filterLogic: 0, displayIndex: 0 },
                uid: Date.now() + Math.floor(Math.random() * 1000), id: Date.now() % 100000
            };
        };

        const renderChips = (folders, currentMode, moduleName) => {
            const chipBar = document.getElementById('folder-chip-bar');
            chipBar.style.display = 'flex';
            let html = '';
            if (currentMode === 'global' && currentViewModule) {
                const dispName = moduleName ? `🌍 ${moduleName}` : '🌍 모듈';
                html += `<button class="chip" data-back-to-modules="1">← 모듈 목록</button>`;
                html += `<button class="chip ${currentViewFolder === "" ? "active" : ""}" data-folder-id="">🏠 ${dispName}</button>`;
            } else {
                html += `<button class="chip ${currentViewFolder === "" ? "active" : ""}" data-folder-id="">🏠 홈</button>`;
            }
            folders.forEach(f => {
                const fName = f.comment || f.name || "이름 없는 폴더";
                const isActive = currentViewFolder === f.key ? "active" : "";
                html += `<button class="chip ${isActive}" data-folder-id="${f.key}">📁 ${fName}</button>`;
            });
            chipBar.innerHTML = html;
            const activeChip = chipBar.querySelector('.chip.active');
            if (activeChip) activeChip.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        };

        const matchesSearch = (lore, q) => {
            if (!q) return true;
            const title = String(lore.comment || lore.name || '').toLowerCase();
            if (title.includes(q)) return true;
            const keys = Array.isArray(lore.keys) ? lore.keys.join(',').toLowerCase() : '';
            if (keys.includes(q)) return true;
            const key = String(lore.key || lore.keyword || '').toLowerCase();
            if (key.includes(q)) return true;
            const content = String(lore.content || '').toLowerCase();
            if (content.includes(q)) return true;
            const memo = String(lore._plugin_memo || '').toLowerCase();
            if (memo.includes(q)) return true;
            return false;
        };

        const renderSearchResults = (targetArray, sourceMode, moduleId, q) => {
            if (!targetArray || targetArray.length === 0) return '';
            const modAttr = moduleId ? `data-module-id="${moduleId}"` : '';
            let out = '';
            targetArray.forEach((lore, idx) => {
                if (lore.mode === 'folder') return;
                if (!matchesSearch(lore, q)) return;
                const title = lore.comment || lore.name || '제목 없음';
                
                let keywords = '없음';
                if (lore.alwaysActive) {
                    keywords = '항상 활성화';
                } else if (lore.keys && Array.isArray(lore.keys) && lore.keys.length > 0) {
                    keywords = lore.keys.join(', ');
                } else if (lore.key) {
                    keywords = lore.key;
                }

                const activeBadge = lore.alwaysActive ? `<span style="font-size:0.75rem; background:var(--accent-success-soft); color:var(--accent-success); padding:3px 8px; border-radius:6px; margin-right:8px; font-weight:700; letter-spacing:0.5px;">ON</span>` : '';
                const memoText = lore._plugin_memo ? lore._plugin_memo : '관리 메모 없음';
                
                let folderTag = '';
                if (lore.folder) {
                    const parent = targetArray.find(f => f.mode === 'folder' && f.key === lore.folder);
                    if (parent) {
                        const fname = parent.comment || parent.name || '폴더';
                        folderTag = `<span style="font-size:0.75rem; color:var(--text-tertiary); margin-right:8px; font-weight:600;">📁 ${fname}</span>`;
                    }
                }
                
                out += `
                    <div class="lore-card" data-source="${sourceMode}" data-lore-index="${idx}" ${modAttr}>
                        <input type="checkbox" class="lore-checkbox" data-source="${sourceMode}" data-lore-index="${idx}" ${modAttr}>
                        <div class="lore-card-icon">📖</div>
                        <div class="lore-card-info">
                            <h4>${activeBadge}${folderTag}${title}</h4>
                            <p style="margin-bottom:3px;"><span style="font-weight:600;">🔑 키워드:</span> ${keywords}</p>
                            <p><span>📝 메모:</span> ${memoText}</p>
                        </div>
                        <div class="lore-card-actions">
                            <button class="btn-edit" data-source="${sourceMode}" data-lore-index="${idx}" ${modAttr}>✏️</button>
                            <button class="btn-delete" data-source="${sourceMode}" data-lore-index="${idx}" ${modAttr}>🗑️</button>
                        </div>
                    </div>
                `;
            });
            return out;
        };

        const renderItems = (targetArray, sourceMode, moduleId = null) => {
            if (!targetArray || targetArray.length === 0) return '';
            const folders = targetArray.filter(l => l.mode === "folder");
            const items = targetArray.filter(l => l.mode !== "folder");
            const itemsByFolder = {};
            const rootItems = [];
            folders.forEach(f => { if (f.key) itemsByFolder[f.key] = []; });
            items.forEach((lore) => {
                lore._originalIndex = targetArray.indexOf(lore);
                if (lore.folder && itemsByFolder[lore.folder]) itemsByFolder[lore.folder].push(lore);
                else rootItems.push(lore);
            });

            let outHTML = '';
            const modAttr = moduleId ? `data-module-id="${moduleId}"` : '';

            const createCardHTML = (lore) => {
                const index = lore._originalIndex;
                const title = lore.comment || lore.name || '제목 없음';
                
                let keywords = '없음';
                if (lore.alwaysActive) {
                    keywords = '항상 활성화';
                } else if (lore.keys && Array.isArray(lore.keys) && lore.keys.length > 0) {
                    keywords = lore.keys.join(', ');
                } else if (lore.key) {
                    keywords = lore.key;
                }
                
                const activeBadge = lore.alwaysActive ? `<span style="font-size:0.75rem; background:var(--accent-success-soft); color:var(--accent-success); padding:3px 8px; border-radius:6px; margin-right:8px; font-weight:700; letter-spacing:0.5px;">ON</span>` : '';
                const memoText = lore._plugin_memo ? lore._plugin_memo : '관리 메모 없음';
                
                return `
                    <div class="lore-card" data-source="${sourceMode}" data-lore-index="${index}" ${modAttr}>
                        <div class="lore-card-left">
                            <input type="checkbox" class="lore-checkbox" data-source="${sourceMode}" data-lore-index="${index}" ${modAttr}>
                            <div class="lore-card-icon">📖</div>
                            <div class="lore-card-info">
                                <h4>${activeBadge}${title}</h4>
                                <p style="margin-bottom:3px;"><span style="font-weight:600;">🔑 키워드:</span> ${keywords}</p>
                                <p><span>📝 메모:</span> ${memoText}</p>
                            </div>
                        </div>
                        <div class="lore-card-actions">
                            <button class="btn-edit" data-source="${sourceMode}" data-lore-index="${index}" ${modAttr}>✏️</button>
                            <button class="btn-delete" data-source="${sourceMode}" data-lore-index="${index}" ${modAttr}>🗑️</button>
                        </div>
                    </div>
                `;
            };

            if (currentViewFolder === "") {
                folders.forEach((folder) => {
                    const folderIndex = targetArray.indexOf(folder);
                    const folderName = folder.comment || folder.name || '이름 없는 폴더';
                    const childCount = (itemsByFolder[folder.key] || []).length;
                    
                    const folderActiveBadge = folder.alwaysActive ? `<span style="font-size:0.75rem; background:var(--accent-success-soft); color:var(--accent-success); padding:3px 8px; border-radius:6px; margin-right:8px; font-weight:700; letter-spacing:0.5px;">ON</span>` : '';
                    outHTML += `
                        <div class="lore-card folder-card" data-folder-id="${folder.key}">
                            <div class="lore-card-left">
                                <input type="checkbox" class="lore-checkbox" data-source="${sourceMode}" data-lore-index="${folderIndex}" ${modAttr} onclick="event.stopPropagation();">
                                <div class="lore-card-icon">📁</div>
                                <div class="lore-card-info">
                                    <h4 style="margin:0;">${folderActiveBadge}${folderName} <span style="color:var(--text-tertiary); font-weight:normal; margin-left:4px;">(${childCount})</span></h4>
                                </div>
                            </div>
                            <div class="lore-card-actions">
                                <button class="btn-edit" data-source="${sourceMode}" data-lore-index="${folderIndex}" ${modAttr} onclick="event.stopPropagation();">✏️</button>
                                <button class="btn-delete" data-source="${sourceMode}" data-lore-index="${folderIndex}" ${modAttr} onclick="event.stopPropagation();">🗑️</button>
                                </div>
                        </div>
                    `;
                });
                rootItems.forEach(lore => { outHTML += createCardHTML(lore); });
            } else {
                if (!itemsByFolder.hasOwnProperty(currentViewFolder)) return ''; 
                const childItems = itemsByFolder[currentViewFolder] || [];
                childItems.length === 0 ? outHTML += '<p style="text-align:center; color:var(--text-tertiary); padding:40px 20px; font-weight:500;">이 폴더는 비어 있습니다.</p>' : childItems.forEach(lore => { outHTML += createCardHTML(lore); });
            }
            return outHTML;
        };

        async function loadLorebooks(mode) {
            const listContainer = document.getElementById('view-list');
            listContainer.innerHTML = '<p style="text-align: center; color: var(--text-tertiary); margin-top: 50px; font-weight: 500;">데이터 로드 중...</p>';
            document.getElementById('select-all-btn').checked = false;
            let htmlString = '';
            let allFoldersForChips = []; 
            const q = currentSearch; 

            if (mode === 'character') {
                const char = await risuai.getCharacter();
                if (!char) { listContainer.innerHTML = '<p style="text-align:center; color: var(--text-tertiary); margin-top: 50px;">캐릭터가 없습니다.</p>'; return; }
                const charLorebooks = getCharLorebookPath(char);
                if (charLorebooks && charLorebooks.length > 0) {
                    if (q) {
                        document.getElementById('folder-chip-bar').style.display = 'none';
                        htmlString = renderSearchResults(charLorebooks, 'character', null, q);
                        if (!htmlString) htmlString = '<p style="text-align:center; color:var(--text-tertiary); margin-top:50px;">검색 결과가 없습니다.</p>';
                    } else {
                        allFoldersForChips = charLorebooks.filter(l => l.mode === "folder");
                        renderChips(allFoldersForChips, 'character');
                        htmlString = renderItems(charLorebooks, 'character');
                    }
                } else {
                    document.getElementById('folder-chip-bar').style.display = 'none';
                    htmlString = '<p style="text-align:center; color:var(--text-tertiary); margin-top:50px;">로어북이 없습니다.</p>';
                }
            } else if (mode === 'chat') {
                const charIdx = await risuai.getCurrentCharacterIndex();
                const chatIdx = await risuai.getCurrentChatIndex();
                if (charIdx === -1 || chatIdx === -1) {
                    listContainer.innerHTML = '<p style="text-align:center; color: var(--text-tertiary); margin-top: 50px;">현재 열려있는 채팅방이 없습니다.</p>';
                    return;
                }
                const chat = await risuai.getChatFromIndex(charIdx, chatIdx);
                if (!chat) {
                    listContainer.innerHTML = '<p style="text-align:center; color: var(--text-tertiary); margin-top: 50px;">채팅 데이터를 불러올 수 없습니다.</p>';
                    return;
                }
                const chatLorebooks = getChatLorebookPath(chat);
                if (chatLorebooks && chatLorebooks.length > 0) {
                    if (q) {
                        document.getElementById('folder-chip-bar').style.display = 'none';
                        htmlString = renderSearchResults(chatLorebooks, 'chat', null, q);
                        if (!htmlString) htmlString = '<p style="text-align:center; color:var(--text-tertiary); margin-top:50px;">검색 결과가 없습니다.</p>';
                    } else {
                        allFoldersForChips = chatLorebooks.filter(l => l.mode === "folder");
                        renderChips(allFoldersForChips, 'chat');
                        htmlString = renderItems(chatLorebooks, 'chat');
                    }
                } else {
                    document.getElementById('folder-chip-bar').style.display = 'none';
                    htmlString = '<p style="text-align:center; color:var(--text-tertiary); margin-top:50px;">채팅방 전용 로어북이 없습니다.</p>';
                }
            } else {
                const db = await risuai.getDatabase(['modules']);
                if (!db || !db.modules) return;
                if (q) {
                    document.getElementById('folder-chip-bar').style.display = 'none';
                    const targetModules = currentViewModule ? db.modules.filter(m => m.id === currentViewModule) : db.modules;
                    targetModules.forEach(mod => {
                        if (mod.lorebook && mod.lorebook.length > 0) {
                            const moduleHTML = renderSearchResults(mod.lorebook, 'global', mod.id, q);
                            if (moduleHTML) {
                                htmlString += `<h3 style="margin:24px 0 12px 0; font-size:1rem; color:var(--text-secondary); font-weight:600;">🌍 ${mod.name || '모듈'}</h3>` + moduleHTML;
                            }
                        }
                    });
                    if (!htmlString) htmlString = '<p style="text-align:center; color:var(--text-tertiary); margin-top:50px;">검색 결과가 없습니다.</p>';
                } else if (!currentViewModule) {
                    document.getElementById('folder-chip-bar').style.display = 'none';
                    const modulesWithLore = db.modules.filter(m => m.lorebook && m.lorebook.length > 0);
                    if (modulesWithLore.length === 0) {
                        htmlString = '<p style="text-align:center; color:var(--text-tertiary); margin-top:50px;">로어북이 있는 모듈이 없습니다.</p>';
                    } else {
                        modulesWithLore.forEach(mod => {
                            const count = mod.lorebook.filter(l => l.mode !== 'folder').length;
                            const folderCount = mod.lorebook.filter(l => l.mode === 'folder').length;
                            const modName = mod.name || '이름 없는 모듈';
                            
                            htmlString += `
                                <div class="lore-card folder-card module-card" data-module-id="${mod.id}">
                                    <div class="lore-card-left">
                                        <div class="lore-card-icon">🌍</div>
                                        <div class="lore-card-info">
                                            <h4 style="margin:0; font-size:1.05rem;">${modName}</h4>
                                            <p style="color:var(--text-secondary); margin-top:4px;">📌 ${count}개 · 📁 ${folderCount}개</p>
                                        </div>
                                    </div>
                                </div>
                            `;
                        });
                    }
                } else {
                    const mod = db.modules.find(m => m.id === currentViewModule);
                    if (!mod) { currentViewModule = ""; await loadLorebooks(mode); return; }
                    if (!mod.lorebook || mod.lorebook.length === 0) {
                        renderChips([], 'global', mod.name);
                        htmlString = '<p style="text-align:center; color:var(--text-tertiary); margin-top:50px;">이 모듈에 로어북이 없습니다.</p>';
                    } else {
                        allFoldersForChips = mod.lorebook.filter(l => l.mode === "folder");
                        renderChips(allFoldersForChips, 'global', mod.name);
                        htmlString = renderItems(mod.lorebook, 'global', mod.id);
                    }
                }
            }
            listContainer.innerHTML = htmlString;
        }

        document.getElementById('folder-chip-bar').addEventListener('click', async (e) => {
            const chip = e.target.closest('.chip');
            if (!chip) return;
            if (chip.getAttribute('data-back-to-modules') === '1') {
                currentViewModule = ""; currentViewFolder = "";
                await loadLorebooks(document.querySelector('.tab-btn.active').getAttribute('data-mode'));
                return;
            }
            currentViewFolder = chip.getAttribute('data-folder-id');
            await loadLorebooks(document.querySelector('.tab-btn.active').getAttribute('data-mode'));
        });

        document.getElementById('view-list').addEventListener('click', async (e) => {
            const moduleCard = e.target.closest('.module-card');
            if (moduleCard) {
                currentViewModule = moduleCard.getAttribute('data-module-id') || "";
                currentViewFolder = "";
                await loadLorebooks(document.querySelector('.tab-btn.active').getAttribute('data-mode'));
                return;
            }
            const folderCard = e.target.closest('.folder-card');
            if (folderCard && !e.target.closest('.lore-card-actions') && !e.target.closest('.lore-checkbox')) {
                currentViewFolder = folderCard.getAttribute('data-folder-id'); await loadLorebooks(document.querySelector('.tab-btn.active').getAttribute('data-mode')); return;
            }
            const deleteBtn = e.target.closest('.btn-delete');
            if (deleteBtn) {
                const source = deleteBtn.getAttribute('data-source');
                const index = parseInt(deleteBtn.getAttribute('data-lore-index'));
                
                if (!confirm('해당 항목을 삭제하시겠습니까?')) return;
                if (!confirm('확인을 누르면 영구 삭제됩니다.')) return;
                
                const detachChildrenIfFolder = (arr, idx) => {
                    const target = arr[idx];
                    if (target && target.mode === 'folder' && target.key) {
                        for (const l of arr) { if (l !== target && l.folder === target.key) l.folder = ''; }
                    }
                };
                if (source === 'character') {
                    const char = await risuai.getCharacter();
                    const path = getCharLorebookPath(char);
                    detachChildrenIfFolder(path, index);
                    path.splice(index, 1);
                    await risuai.setCharacter(char);
                } else if (source === 'chat') {
                    const charIdx = await risuai.getCurrentCharacterIndex();
                    const chatIdx = await risuai.getCurrentChatIndex();
                    const chat = await risuai.getChatFromIndex(charIdx, chatIdx);
                    if (chat) {
                        const path = getChatLorebookPath(chat);
                        detachChildrenIfFolder(path, index);
                        path.splice(index, 1);
                        await risuai.setChatToIndex(charIdx, chatIdx, chat);
                    }
                } else {
                    const db = await risuai.getDatabase(['modules']);
                    const mod = db.modules.find(m => m.id === deleteBtn.getAttribute('data-module-id'));
                    detachChildrenIfFolder(mod.lorebook, index);
                    mod.lorebook.splice(index, 1);
                    await risuai.setDatabase(db);
                }
                await loadLorebooks(document.querySelector('.tab-btn.active').getAttribute('data-mode')); return; 
            }
            const editBtn = e.target.closest('.btn-edit');
            if (!editBtn) return;
            const source = editBtn.getAttribute('data-source');
            const index = parseInt(editBtn.getAttribute('data-lore-index'));
            let loreData = null;
            if (source === 'character') { 
                const char = await risuai.getCharacter(); 
                loreData = getCharLorebookPath(char)[index]; 
                updateFolderDropdown(getCharLorebookPath(char)); 
            } else if (source === 'chat') {
                const charIdx = await risuai.getCurrentCharacterIndex();
                const chatIdx = await risuai.getCurrentChatIndex();
                const chat = await risuai.getChatFromIndex(charIdx, chatIdx);
                if (chat) {
                    loreData = getChatLorebookPath(chat)[index];
                    updateFolderDropdown(getChatLorebookPath(chat));
                }
            } else { 
                const db = await risuai.getDatabase(['modules']); 
                const mod = db.modules.find(m => m.id === editBtn.getAttribute('data-module-id')); 
                loreData = mod.lorebook[index]; 
                updateFolderDropdown(mod.lorebook); 
            }
            
            if (loreData) {
                const isFolder = loreData.mode === "folder";
                currentEditState = { mode: 'edit', source, index, moduleId: editBtn.getAttribute('data-module-id'), isFolder };
                
                if (isFolder) {
                    document.getElementById('folder-modal-title').innerText = '폴더 정보 수정';
                    document.getElementById('folder-modal-name').value = loreData.comment || loreData.name || '';
                    document.getElementById('folder-modal-active').checked = loreData.alwaysActive ?? loreData.constant ?? false;
                    document.getElementById('save-folder-btn').innerText = '저장';
                    document.getElementById('folder-modal').style.display = 'flex';
                } else {
                    document.getElementById('modal-title').style.display = 'block';
                    document.getElementById('modal-title').innerText = '로어북 수정';
                    
                    document.getElementById('lore-title').value = loreData.comment || loreData.name || '';
                    document.getElementById('lore-keyword').value = loreData.keys?.join(', ') || loreData.key || '';
                    document.getElementById('lore-always-active').checked = loreData.alwaysActive ?? loreData.constant ?? false;
                    document.getElementById('lore-memo').value = loreData._plugin_memo || '';
                    document.getElementById('lore-content').value = loreData.content || '';
                    document.getElementById('lore-order').value = loreData.insertorder ?? loreData.insertion_order ?? 100;
                    document.getElementById('lore-folder').value = loreData.folder || "";
                    
                    document.getElementById('editor-modal').style.display = 'flex';
                }
            }
        });

        document.getElementById('open-modal-btn').addEventListener('click', async () => {
            const activeMode = document.querySelector('.tab-btn.active').getAttribute('data-mode');
            if (activeMode === 'global' && !currentViewModule) {
                alert('먼저 데이터를 추가할 모듈을 선택해주세요.');
                return;
            }
            if (activeMode === 'chat') {
                const charIdx = await risuai.getCurrentCharacterIndex();
                const chatIdx = await risuai.getCurrentChatIndex();
                if (charIdx === -1 || chatIdx === -1) {
                    alert('현재 열려있는 채팅방이 없습니다.');
                    return;
                }
            }
            document.getElementById('choice-modal').style.display = 'flex';
        });

        document.getElementById('btn-choose-folder').addEventListener('click', () => {
            document.getElementById('choice-modal').style.display = 'none';
            const activeMode = document.querySelector('.tab-btn.active').getAttribute('data-mode');
            currentEditState = { mode: 'add', source: activeMode, index: -1, moduleId: activeMode === 'global' ? currentViewModule : null, isFolder: true };
            
            document.getElementById('folder-modal-title').innerText = '새 폴더 만들기';
            document.getElementById('folder-modal-name').value = '';
            document.getElementById('folder-modal-active').checked = false;
            document.getElementById('save-folder-btn').innerText = '생성';
            document.getElementById('folder-modal').style.display = 'flex';
        });

        document.getElementById('btn-choose-lore').addEventListener('click', async () => {
            document.getElementById('choice-modal').style.display = 'none';
            const activeMode = document.querySelector('.tab-btn.active').getAttribute('data-mode');
            currentEditState = { mode: 'add', source: activeMode, index: -1, moduleId: activeMode === 'global' ? currentViewModule : null, isFolder: false };
            
            document.getElementById('modal-title').style.display = 'block';
            document.getElementById('modal-title').innerText = '새 로어북 작성';
            
            document.getElementById('lore-title').value = ''; 
            document.getElementById('lore-keyword').value = ''; 
            document.getElementById('lore-content').value = '';
            document.getElementById('lore-memo').value = '';
            document.getElementById('lore-order').value = '100';
            document.getElementById('lore-always-active').checked = false;
            document.getElementById('time-y').value = ''; document.getElementById('time-m').value = ''; document.getElementById('time-d').value = '';

            if (activeMode === 'character') {
                updateFolderDropdown(getCharLorebookPath(await risuai.getCharacter()));
            } else if (activeMode === 'chat') {
                const charIdx = await risuai.getCurrentCharacterIndex();
                const chatIdx = await risuai.getCurrentChatIndex();
                const chat = await risuai.getChatFromIndex(charIdx, chatIdx);
                updateFolderDropdown(chat ? getChatLorebookPath(chat) : []);
            } else {
                const db = await risuai.getDatabase(['modules']);
                const mod = db && db.modules ? db.modules.find(m => m.id === currentViewModule) : null;
                updateFolderDropdown(mod && mod.lorebook ? mod.lorebook : []);
            }
            document.getElementById('lore-folder').value = currentViewFolder || "";
            document.getElementById('editor-modal').style.display = 'flex';
        });

        document.getElementById('save-folder-btn').addEventListener('click', async () => {
            const folderName = document.getElementById('folder-modal-name').value.trim();
            const alwaysActive = document.getElementById('folder-modal-active').checked;
            
            const activeMode = document.querySelector('.tab-btn.active').getAttribute('data-mode');

            if (currentEditState.mode === 'add') {
                const newFolder = generateFolderObject(folderName || "이름 없는 폴더");
                newFolder.alwaysActive = newFolder.constant = alwaysActive;

                if (activeMode === 'character') {
                    const char = await risuai.getCharacter();
                    getCharLorebookPath(char).push(newFolder);
                    await risuai.setCharacter(char);
                } else if (activeMode === 'chat') {
                    const charIdx = await risuai.getCurrentCharacterIndex();
                    const chatIdx = await risuai.getCurrentChatIndex();
                    const chat = await risuai.getChatFromIndex(charIdx, chatIdx);
                    if (chat) {
                        getChatLorebookPath(chat).push(newFolder);
                        await risuai.setChatToIndex(charIdx, chatIdx, chat);
                    }
                } else {
                    const targetModuleId = currentViewModule;
                    const db = await risuai.getDatabase(['modules']);
                    const mod = db.modules.find(m => m.id === targetModuleId);
                    if (!mod.lorebook) mod.lorebook = [];
                    mod.lorebook.push(newFolder);
                    await risuai.setDatabase(db);
                }
                currentViewFolder = newFolder.key; 
            } else {
                if (currentEditState.source === 'character') {
                    const char = await risuai.getCharacter();
                    const l = getCharLorebookPath(char)[currentEditState.index];
                    l.comment = l.name = folderName || "이름 없는 폴더";
                    l.alwaysActive = l.constant = alwaysActive;
                    await risuai.setCharacter(char);
                } else if (currentEditState.source === 'chat') {
                    const charIdx = await risuai.getCurrentCharacterIndex();
                    const chatIdx = await risuai.getCurrentChatIndex();
                    const chat = await risuai.getChatFromIndex(charIdx, chatIdx);
                    if (chat) {
                        const l = getChatLorebookPath(chat)[currentEditState.index];
                        l.comment = l.name = folderName || "이름 없는 폴더";
                        l.alwaysActive = l.constant = alwaysActive;
                        await risuai.setChatToIndex(charIdx, chatIdx, chat);
                    }
                } else {
                    const db = await risuai.getDatabase(['modules']);
                    const l = db.modules.find(m => m.id === currentEditState.moduleId).lorebook[currentEditState.index];
                    l.comment = l.name = folderName || "이름 없는 폴더";
                    l.alwaysActive = l.constant = alwaysActive;
                    await risuai.setDatabase(db);
                }
            }
            document.getElementById('folder-modal').style.display = 'none';
            await loadLorebooks(activeMode); 
        });

        document.getElementById('save-lore-btn').addEventListener('click', async () => {
            const alwaysActive = document.getElementById('lore-always-active').checked;
            const folder = document.getElementById('lore-folder').value;
            const order = parseInt(document.getElementById('lore-order').value) || 100;
            
            const title = document.getElementById('lore-title').value.trim();
            const keyword = document.getElementById('lore-keyword').value.trim();
            const content = document.getElementById('lore-content').value.trim();
            const memo = document.getElementById('lore-memo').value.trim();

            const newLore = generateHybridLore(title, keyword, memo, content, folder, order, alwaysActive);
            
            if (currentEditState.source === 'character') {
                const char = await risuai.getCharacter();
                const path = getCharLorebookPath(char);
                currentEditState.mode === 'add' ? path.push(newLore) : path[currentEditState.index] = {...path[currentEditState.index], ...newLore};
                await risuai.setCharacter(char);
            } else if (currentEditState.source === 'chat') {
                const charIdx = await risuai.getCurrentCharacterIndex();
                const chatIdx = await risuai.getCurrentChatIndex();
                const chat = await risuai.getChatFromIndex(charIdx, chatIdx);
                if (chat) {
                    const path = getChatLorebookPath(chat);
                    currentEditState.mode === 'add' ? path.push(newLore) : path[currentEditState.index] = {...path[currentEditState.index], ...newLore};
                    await risuai.setChatToIndex(charIdx, chatIdx, chat);
                }
            } else {
                const targetModuleId = currentEditState.moduleId || currentViewModule;
                const db = await risuai.getDatabase(['modules']);
                const mod = db.modules.find(m => m.id === targetModuleId);
                if (!mod.lorebook) mod.lorebook = [];
                currentEditState.mode === 'add' ? mod.lorebook.push(newLore) : mod.lorebook[currentEditState.index] = {...mod.lorebook[currentEditState.index], ...newLore};
                await risuai.setDatabase(db);
            }
            
            document.getElementById('editor-modal').style.display = 'none'; 
            if (currentViewFolder !== folder) currentViewFolder = folder;
            await loadLorebooks(document.querySelector('.tab-btn.active').getAttribute('data-mode'));
        });

        document.getElementById('btn-mass-delete').addEventListener('click', async () => {
            const boxes = document.querySelectorAll('.lore-checkbox:checked');
            if (boxes.length === 0) return;
            
            if (!confirm('해당 항목을 삭제하시겠습니까?')) return;
            if (!confirm('확인을 누르면 영구 삭제됩니다.')) return;

            const deletes = Array.from(boxes).map(b => ({
                source: b.getAttribute('data-source'),
                index: parseInt(b.getAttribute('data-lore-index')),
                moduleId: b.getAttribute('data-module-id') || null
            }));

            const detachChildrenOfDeletedFolders = (arr, indices) => {
                const deletedFolderKeys = new Set();
                for (const i of indices) {
                    const t = arr[i];
                    if (t && t.mode === 'folder' && t.key) deletedFolderKeys.add(t.key);
                }
                if (deletedFolderKeys.size === 0) return;
                const deletedIdxSet = new Set(indices);
                arr.forEach((l, idx) => {
                    if (deletedIdxSet.has(idx)) return; 
                    if (l.folder && deletedFolderKeys.has(l.folder)) l.folder = '';
                });
            };

            if (deletes[0].source === 'character') {
                const char = await risuai.getCharacter();
                const path = getCharLorebookPath(char);
                detachChildrenOfDeletedFolders(path, deletes.map(d => d.index));
                deletes.sort((a,b)=>b.index-a.index).forEach(d => path.splice(d.index, 1));
                await risuai.setCharacter(char);
            } else if (deletes[0].source === 'chat') {
                const charIdx = await risuai.getCurrentCharacterIndex();
                const chatIdx = await risuai.getCurrentChatIndex();
                const chat = await risuai.getChatFromIndex(charIdx, chatIdx);
                if (chat) {
                    const path = getChatLorebookPath(chat);
                    detachChildrenOfDeletedFolders(path, deletes.map(d => d.index));
                    deletes.sort((a,b)=>b.index-a.index).forEach(d => path.splice(d.index, 1));
                    await risuai.setChatToIndex(charIdx, chatIdx, chat);
                }
            } else {
                const db = await risuai.getDatabase(['modules']);
                const byModule = {};
                for (const d of deletes) {
                    const mid = d.moduleId;
                    if (!mid) continue;
                    if (!byModule[mid]) byModule[mid] = [];
                    byModule[mid].push(d.index);
                }
                for (const mid of Object.keys(byModule)) {
                    const mod = db.modules.find(m => m.id === mid);
                    if (!mod || !mod.lorebook) continue;
                    const indices = byModule[mid];
                    detachChildrenOfDeletedFolders(mod.lorebook, indices);
                    indices.sort((a,b)=>b-a).forEach(idx => mod.lorebook.splice(idx, 1));
                }
                await risuai.setDatabase(db);
            }
            await loadLorebooks(document.querySelector('.tab-btn.active').getAttribute('data-mode'));
        });

        document.querySelectorAll('.tab-btn').forEach(btn => btn.addEventListener('click', async () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active')); btn.classList.add('active');
            currentViewFolder = "";
            currentSearch = "";
            currentViewModule = "";
            const sInput = document.getElementById('search-input');
            if (sInput) sInput.value = "";
            await loadLorebooks(btn.getAttribute('data-mode'));
        }));

        document.getElementById('search-input').addEventListener('input', async (e) => {
            currentSearch = (e.target.value || '').trim().toLowerCase();
            await loadLorebooks(document.querySelector('.tab-btn.active').getAttribute('data-mode'));
        });

        await loadLorebooks('character');
    };

    await risuai.registerSetting('로어북 매니저', openLorebookManager, '📖', 'html');
    await risuai.registerButton({ name: '로어북 열기', icon: '📖', iconType: 'html', location: 'hamburger', id: 'btn-quick-lorebook-manager' }, openLorebookManager);

})();