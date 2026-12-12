/* ============================================================================
   WINBOX GAMEPAD / CONTROLS
   Xbox, PlayStation (PS1-PS5), Nintendo, genéricos Windows/Android,
   Steam Deck y Legion Go. Usa la Gamepad API y la navegación del shell.
   ============================================================================ */
(function () {
    'use strict';

    const GP_I18N = {
        en: {
            settings_title_controls: "Controls",
            settings_desc_controls: "Set up keyboard and gamepad navigation",
            settings_gamepad: "Gamepad",
            settings_gamepad_enabled: "Enable gamepad",
            settings_gamepad_enabled_desc: "Navigate the whole interface with Xbox, PlayStation, generic Windows/Android controllers and Steam Deck or Legion Go.",
            settings_gamepad_preset: "Button layout",
            settings_gamepad_preset_desc: "Automatic detects Xbox, PlayStation, Nintendo and generic pads. Choose a layout if the buttons do not match.",
            settings_gamepad_preset_auto: "Automatic",
            settings_gamepad_preset_generic: "Generic",
            settings_gamepad_deadzone: "Stick dead zone",
            settings_gamepad_deadzone_desc: "Increase it if the pointer moves by itself with the stick at rest.",
            settings_gamepad_repeat: "Repeat speed",
            settings_gamepad_repeat_desc: "How long before a held direction repeats.",
            settings_gamepad_rumble: "Vibration",
            settings_gamepad_rumble_desc: "Vibrates on confirm or back, if supported.",
            settings_gamepad_hints: "Show button hints",
            settings_gamepad_hints_desc: "Shows a bar with available buttons when using the gamepad.",
            settings_gamepad_status: "Gamepad status",
            settings_gamepad_connection: "Connection",
            settings_gamepad_none: "No gamepad connected. Press a button to detect it.",
            settings_gamepad_test: "Test vibration",
            settings_gamepad_note: "On Android and handheld consoles such as Steam Deck or Legion Go, connect the controller over Bluetooth or USB and press a button so the browser detects it. Gamepad navigation works without keyboard or mouse.",
            gamepad_hint_accept: "Select",
            gamepad_hint_back: "Back",
            gamepad_hint_scroll: "Scroll",
            gamepad_hint_menu: "Menu",
            gamepad_hint_tabs: "Tabs",
            gamepad_hint_desktop: "Desktop",
            gamepad_hint_close: "Close",
            gamepad_connected: "Gamepad connected",
            gamepad_disconnected: "Gamepad disconnected",
            settings_gamepad_swap: "Swap confirm / back",
            settings_gamepad_swap_desc: "Useful for generic PSX/PS2 pads or adapters where A and B are inverted.",
            gamepad_buttons_label: "Buttons",
            settings_console: "Console mode",
            settings_window_controls: "Show close and minimize buttons",
            settings_window_controls_desc: "Turn off to hide the window buttons. Manage apps from the Home menu.",
            settings_running_indicators: "Show running app indicators",
            settings_running_indicators_desc: "Green dot or ring on apps that keep running, even minimized.",
            settings_console_hint: "When the taskbar is hidden, the floating Home button appears. Open and minimized apps stay available in Recent.",
            settings_console_titlebar: "Show window bar in console mode",
            settings_console_titlebar_desc: "Off by default for a cleaner console. Turn it on to show the title bar with minimize and close.",
            console_home: "Home menu",
            console_running_apps: "Running apps",
            console_no_running: "No open apps",
            console_close: "Close",
            console_switch: "Switch",
            running_app: "Running",
            modal_switch_app: "Go to app",
            modal_close_app: "Close app",
            modal_close: "Close",
            modal_status: "Status",
            gamepad_hint_apply: "Apply",
        },
        es: {
            settings_title_controls: "Controles",
            settings_desc_controls: "Configura teclado y mandos para jugar como en una consola",
            settings_gamepad: "Mando",
            settings_gamepad_enabled: "Activar mando",
            settings_gamepad_enabled_desc: "Navega por toda la interfaz con Xbox, PlayStation, mandos genéricos de Windows/Android y controles de Steam Deck o Legion Go.",
            settings_gamepad_preset: "Disposición de botones",
            settings_gamepad_preset_desc: "Automática detecta Xbox, PlayStation, Nintendo y mandos genéricos. Elegí una disposición si los botones no coinciden.",
            settings_gamepad_preset_auto: "Automática",
            settings_gamepad_preset_generic: "Genérico",
            settings_gamepad_deadzone: "Zona muerta del stick",
            settings_gamepad_deadzone_desc: "Subila si el cursor se mueve solo con el stick en reposo.",
            settings_gamepad_repeat: "Velocidad de repetición",
            settings_gamepad_repeat_desc: "Cuánto tarda en repetirse la dirección al mantener el stick o la cruceta.",
            settings_gamepad_rumble: "Vibración",
            settings_gamepad_rumble_desc: "Vibra al confirmar o volver, si el mando lo soporta.",
            settings_gamepad_hints: "Mostrar ayuda de botones",
            settings_gamepad_hints_desc: "Muestra una barra con los botones disponibles al usar el mando.",
            settings_gamepad_status: "Estado del mando",
            settings_gamepad_connection: "Conexión",
            settings_gamepad_none: "No hay ningún mando conectado. Presioná un botón para detectarlo.",
            settings_gamepad_test: "Probar vibración",
            settings_gamepad_note: "En Android y en consolas portátiles como Steam Deck o Legion Go, conectá el mando por Bluetooth o USB y presioná un botón para que el navegador lo detecte. La navegación por mando funciona sin teclado ni mouse.",
            gamepad_hint_accept: "Elegir",
            gamepad_hint_back: "Volver",
            gamepad_hint_scroll: "Desplazar",
            gamepad_hint_menu: "Menú",
            gamepad_hint_tabs: "Pestañas",
            gamepad_hint_desktop: "Escritorio",
            gamepad_hint_close: "Cerrar",
            gamepad_connected: "Mando conectado",
            gamepad_disconnected: "Mando desconectado",
            settings_gamepad_swap: "Intercambiar confirmar / volver",
            settings_gamepad_swap_desc: "Útil en mandos PSX/PS2 genéricos o adaptadores donde A y B están invertidos.",
            gamepad_buttons_label: "Botones",
            settings_console: "Modo consola",
            settings_window_controls: "Mostrar botones de cerrar y minimizar",
            settings_window_controls_desc: "Al desactivarlo, las ventanas no muestran los botones de la esquina. Gestioná las apps desde el menú Home.",
            settings_running_indicators: "Mostrar indicadores de apps abiertas",
            settings_running_indicators_desc: "Punto verde o anillo en las apps que siguen en ejecución, incluso minimizadas.",
            settings_console_hint: "Al ocultar la barra de tareas aparece el botón Home flotante. Las apps abiertas y minimizadas quedan disponibles en Recientes.",
            settings_console_titlebar: "Mostrar barra de ventana en modo consola",
            settings_console_titlebar_desc: "Desactivada por defecto para una consola más limpia. Activala para ver la barra de título con minimizar y cerrar.",
            console_home: "Menú Home",
            console_running_apps: "Aplicaciones en ejecución",
            console_no_running: "No hay aplicaciones abiertas",
            console_close: "Cerrar",
            console_switch: "Cambiar",
            running_app: "En ejecución",
            modal_switch_app: "Ir a la app",
            modal_close_app: "Cerrar app",
            modal_close: "Cerrar",
            modal_status: "Estado",
            gamepad_hint_apply: "Aplicar",
        },
        fr: {
            settings_title_controls: "Contrôles",
            settings_desc_controls: "Configurez le clavier et les manettes pour une navigation de console",
            settings_gamepad: "Manette",
            settings_gamepad_enabled: "Activer la manette",
            settings_gamepad_enabled_desc: "Naviguez dans toute l'interface avec Xbox, PlayStation, manettes Windows/Android et Steam Deck ou Legion Go.",
            settings_gamepad_preset: "Disposition des boutons",
            settings_gamepad_preset_desc: "Automatique détecte Xbox, PlayStation, Nintendo et manettes génériques. Choisissez une disposition si les boutons ne correspondent pas.",
            settings_gamepad_preset_auto: "Automatique",
            settings_gamepad_preset_generic: "Générique",
            settings_gamepad_deadzone: "Zone morte du stick",
            settings_gamepad_deadzone_desc: "Augmentez-la si le curseur bouge seul au repos.",
            settings_gamepad_repeat: "Vitesse de répétition",
            settings_gamepad_repeat_desc: "Délai avant la répétition d'une direction maintenue.",
            settings_gamepad_rumble: "Vibration",
            settings_gamepad_rumble_desc: "Vibre à la validation ou au retour, si la manette le permet.",
            settings_gamepad_hints: "Afficher l'aide des boutons",
            settings_gamepad_hints_desc: "Affiche une barre avec les boutons disponibles lors de l'utilisation de la manette.",
            settings_gamepad_status: "État de la manette",
            settings_gamepad_connection: "Connexion",
            settings_gamepad_none: "Aucune manette connectée. Appuyez sur un bouton pour la détecter.",
            settings_gamepad_test: "Tester la vibration",
            settings_gamepad_note: "Sur Android et les consoles portables comme Steam Deck ou Legion Go, connectez la manette en Bluetooth ou USB et appuyez sur un bouton pour que le navigateur la détecte. La navigation fonctionne sans clavier ni souris.",
            gamepad_hint_accept: "Valider",
            gamepad_hint_back: "Retour",
            gamepad_hint_scroll: "Défiler",
            gamepad_hint_menu: "Menu",
            gamepad_hint_tabs: "Onglets",
            gamepad_hint_desktop: "Bureau",
            gamepad_hint_close: "Fermer",
            gamepad_connected: "Manette connectée",
            gamepad_disconnected: "Manette déconnectée",
            settings_gamepad_swap: "Inverser valider / retour",
            settings_gamepad_swap_desc: "Utile pour les manettes PSX/PS2 génériques ou les adaptateurs où A et B sont inversés.",
            gamepad_buttons_label: "Boutons",
            settings_console: "Mode console",
            settings_window_controls: "Afficher les boutons fermer et réduire",
            settings_window_controls_desc: "Désactivez pour masquer les boutons de fenêtre. Gérez les applis depuis le menu Accueil.",
            settings_running_indicators: "Afficher les indicateurs d'applis ouvertes",
            settings_running_indicators_desc: "Point vert ou anneau sur les applis qui restent ouvertes, même réduites.",
            settings_console_hint: "Lorsque la barre des tâches est masquée, le bouton Accueil flottant apparaît. Les applis ouvertes et réduites restent disponibles dans Récents.",
            settings_console_titlebar: "Afficher la barre de fenêtre en mode console",
            settings_console_titlebar_desc: "Désactivée par défaut pour une console plus propre. Activez-la pour afficher la barre de titre avec réduire et fermer.",
            console_home: "Menu Accueil",
            console_running_apps: "Applications en cours",
            console_no_running: "Aucune application ouverte",
            console_close: "Fermer",
            console_switch: "Changer",
            running_app: "En cours",
            modal_switch_app: "Aller à l'appli",
            modal_close_app: "Fermer l'appli",
            modal_close: "Fermer",
            modal_status: "Statut",
            gamepad_hint_apply: "Appliquer",
        },
        de: {
            settings_title_controls: "Steuerung",
            settings_desc_controls: "Tastatur und Controller für Konsolen-Navigation einrichten",
            settings_gamepad: "Controller",
            settings_gamepad_enabled: "Controller aktivieren",
            settings_gamepad_enabled_desc: "Navigiere durch die gesamte Oberfläche mit Xbox, PlayStation, generischen Windows/Android-Controllern und Steam Deck oder Legion Go.",
            settings_gamepad_preset: "Tastenbelegung",
            settings_gamepad_preset_desc: "Automatisch erkennt Xbox, PlayStation, Nintendo und generische Controller. Wähle eine Belegung, wenn die Tasten nicht passen.",
            settings_gamepad_preset_auto: "Automatisch",
            settings_gamepad_preset_generic: "Generisch",
            settings_gamepad_deadzone: "Stick-Totzone",
            settings_gamepad_deadzone_desc: "Erhöhe sie, wenn sich der Cursor im Ruhezustand bewegt.",
            settings_gamepad_repeat: "Wiederholgeschwindigkeit",
            settings_gamepad_repeat_desc: "Wie lange eine gehaltene Richtung bis zur Wiederholung braucht.",
            settings_gamepad_rumble: "Vibration",
            settings_gamepad_rumble_desc: "Vibriert bei Bestätigen oder Zurück, wenn unterstützt.",
            settings_gamepad_hints: "Tastenhinweise anzeigen",
            settings_gamepad_hints_desc: "Zeigt eine Leiste mit verfügbaren Tasten bei Verwendung des Controllers.",
            settings_gamepad_status: "Controller-Status",
            settings_gamepad_connection: "Verbindung",
            settings_gamepad_none: "Kein Controller verbunden. Drücke eine Taste, um ihn zu erkennen.",
            settings_gamepad_test: "Vibration testen",
            settings_gamepad_note: "Unter Android und auf Handheld-Konsolen wie Steam Deck oder Legion Go den Controller per Bluetooth oder USB verbinden und eine Taste drücken, damit der Browser ihn erkennt. Die Navigation funktioniert ohne Tastatur und Maus.",
            gamepad_hint_accept: "Auswählen",
            gamepad_hint_back: "Zurück",
            gamepad_hint_scroll: "Scrollen",
            gamepad_hint_menu: "Menü",
            gamepad_hint_tabs: "Tabs",
            gamepad_hint_desktop: "Desktop",
            gamepad_hint_close: "Schließen",
            gamepad_connected: "Controller verbunden",
            gamepad_disconnected: "Controller getrennt",
            settings_gamepad_swap: "Bestätigen / Zurück tauschen",
            settings_gamepad_swap_desc: "Nützlich für generische PSX/PS2-Controller oder Adapter, bei denen A und B vertauscht sind.",
            gamepad_buttons_label: "Tasten",
            settings_console: "Konsolenmodus",
            settings_window_controls: "Schließen- und Minimieren-Tasten anzeigen",
            settings_window_controls_desc: "Deaktivieren, um die Fenstertasten auszublenden. Verwalte Apps über das Home-Menü.",
            settings_running_indicators: "Indikatoren für laufende Apps anzeigen",
            settings_running_indicators_desc: "Grüner Punkt oder Ring bei Apps, die weiterlaufen, auch minimiert.",
            settings_console_hint: "Wenn die Taskleiste ausgeblendet ist, erscheint die schwebende Home-Taste. Offene und minimierte Apps bleiben unter Zuletzt verwendet verfügbar.",
            settings_console_titlebar: "Fensterleiste im Konsolenmodus anzeigen",
            settings_console_titlebar_desc: "Standardmäßig aus für eine saubere Konsole. Aktiviere sie, um die Titelleiste mit Minimieren und Schließen anzuzeigen.",
            console_home: "Home-Menü",
            console_running_apps: "Laufende Apps",
            console_no_running: "Keine offenen Apps",
            console_close: "Schließen",
            console_switch: "Wechseln",
            running_app: "Läuft",
            modal_switch_app: "Zur App",
            modal_close_app: "App schließen",
            modal_close: "Schließen",
            modal_status: "Status",
            gamepad_hint_apply: "Anwenden",
        },
        pt: {
            settings_title_controls: "Controlos",
            settings_desc_controls: "Configura teclado e comandos para uma navegação de consola",
            settings_gamepad: "Comando",
            settings_gamepad_enabled: "Ativar comando",
            settings_gamepad_enabled_desc: "Navega por toda a interface com Xbox, PlayStation, comandos Windows/Android e Steam Deck ou Legion Go.",
            settings_gamepad_preset: "Disposição dos botões",
            settings_gamepad_preset_desc: "Automática deteta Xbox, PlayStation, Nintendo e comandos genéricos. Escolhe uma disposição se os botões não coincidirem.",
            settings_gamepad_preset_auto: "Automática",
            settings_gamepad_preset_generic: "Genérico",
            settings_gamepad_deadzone: "Zona morta do stick",
            settings_gamepad_deadzone_desc: "Aumenta-a se o cursor se mover sozinho com o stick em repouso.",
            settings_gamepad_repeat: "Velocidade de repetição",
            settings_gamepad_repeat_desc: "Quanto tempo até uma direção mantida repetir.",
            settings_gamepad_rumble: "Vibração",
            settings_gamepad_rumble_desc: "Vibra ao confirmar ou voltar, se o comando suportar.",
            settings_gamepad_hints: "Mostrar ajuda dos botões",
            settings_gamepad_hints_desc: "Mostra uma barra com os botões disponíveis ao usar o comando.",
            settings_gamepad_status: "Estado do comando",
            settings_gamepad_connection: "Ligação",
            settings_gamepad_none: "Nenhum comando ligado. Prime um botão para o detetar.",
            settings_gamepad_test: "Testar vibração",
            settings_gamepad_note: "No Android e em consolas portáteis como Steam Deck ou Legion Go, liga o comando por Bluetooth ou USB e prime um botão para o navegador o detetar. A navegação funciona sem teclado nem rato.",
            gamepad_hint_accept: "Escolher",
            gamepad_hint_back: "Voltar",
            gamepad_hint_scroll: "Deslocar",
            gamepad_hint_menu: "Menu",
            gamepad_hint_tabs: "Separadores",
            gamepad_hint_desktop: "Ambiente de trabalho",
            gamepad_hint_close: "Fechar",
            gamepad_connected: "Comando ligado",
            gamepad_disconnected: "Comando desligado",
            settings_gamepad_swap: "Trocar confirmar / voltar",
            settings_gamepad_swap_desc: "Útil em comandos PSX/PS2 genéricos ou adaptadores onde A e B estão invertidos.",
            gamepad_buttons_label: "Botões",
            settings_console: "Modo consola",
            settings_window_controls: "Mostrar botões de fechar e minimizar",
            settings_window_controls_desc: "Desativa para esconder os botões da janela. Gere as apps no menu Início.",
            settings_running_indicators: "Mostrar indicadores de apps abertas",
            settings_running_indicators_desc: "Ponto verde ou anel nas apps que continuam abertas, mesmo minimizadas.",
            settings_console_hint: "Ao ocultar a barra de tarefas aparece o botão Início flutuante. As apps abertas e minimizadas ficam disponíveis em Recentes.",
            settings_console_titlebar: "Mostrar barra de janela no modo consola",
            settings_console_titlebar_desc: "Desativada por predefinição para uma consola mais limpa. Ativa-a para mostrar a barra de título com minimizar e fechar.",
            console_home: "Menu Início",
            console_running_apps: "Aplicações em execução",
            console_no_running: "Nenhuma aplicação aberta",
            console_close: "Fechar",
            console_switch: "Mudar",
            running_app: "Em execução",
            modal_switch_app: "Ir para a app",
            modal_close_app: "Fechar app",
            modal_close: "Fechar",
            modal_status: "Estado",
            gamepad_hint_apply: "Aplicar",
        },
        ru: {
            settings_title_controls: "Управление",
            settings_desc_controls: "Настройка клавиатуры и геймпада для консольной навигации",
            settings_gamepad: "Геймпад",
            settings_gamepad_enabled: "Включить геймпад",
            settings_gamepad_enabled_desc: "Навигация по всему интерфейсу с Xbox, PlayStation, универсальными геймпадами Windows/Android и Steam Deck или Legion Go.",
            settings_gamepad_preset: "Раскладка кнопок",
            settings_gamepad_preset_desc: "Автоматически определяет Xbox, PlayStation, Nintendo и универсальные геймпады. Выберите раскладку, если кнопки не совпадают.",
            settings_gamepad_preset_auto: "Автоматически",
            settings_gamepad_preset_generic: "Универсальная",
            settings_gamepad_deadzone: "Мёртвая зона стика",
            settings_gamepad_deadzone_desc: "Увеличьте, если курсор двигается сам при неподвижном стике.",
            settings_gamepad_repeat: "Скорость повтора",
            settings_gamepad_repeat_desc: "Задержка перед повтором удерживаемого направления.",
            settings_gamepad_rumble: "Вибрация",
            settings_gamepad_rumble_desc: "Вибрация при подтверждении или возврате, если поддерживается.",
            settings_gamepad_hints: "Показывать подсказки кнопок",
            settings_gamepad_hints_desc: "Показывает панель с доступными кнопками при использовании геймпада.",
            settings_gamepad_status: "Состояние геймпада",
            settings_gamepad_connection: "Подключение",
            settings_gamepad_none: "Геймпад не подключён. Нажмите кнопку для обнаружения.",
            settings_gamepad_test: "Проверить вибрацию",
            settings_gamepad_note: "На Android и портативных консолях вроде Steam Deck или Legion Go подключите геймпад по Bluetooth или USB и нажмите кнопку, чтобы браузер его обнаружил. Навигация работает без клавиатуры и мыши.",
            gamepad_hint_accept: "Выбрать",
            gamepad_hint_back: "Назад",
            gamepad_hint_scroll: "Прокрутка",
            gamepad_hint_menu: "Меню",
            gamepad_hint_tabs: "Вкладки",
            gamepad_hint_desktop: "Рабочий стол",
            gamepad_hint_close: "Закрыть",
            gamepad_connected: "Геймпад подключён",
            gamepad_disconnected: "Геймпад отключён",
            settings_gamepad_swap: "Поменять подтверждение / назад",
            settings_gamepad_swap_desc: "Полезно для универсальных геймпадов PSX/PS2 или адаптеров, где A и B перепутаны.",
            gamepad_buttons_label: "Кнопки",
            settings_console: "Режим консоли",
            settings_window_controls: "Показывать кнопки закрытия и сворачивания",
            settings_window_controls_desc: "Отключите, чтобы скрыть кнопки окна. Управляйте приложениями через меню Home.",
            settings_running_indicators: "Показывать индикаторы запущенных приложений",
            settings_running_indicators_desc: "Зелёная точка или кольцо у приложений, которые продолжают работать, даже свёрнуты.",
            settings_console_hint: "При скрытой панели задач появляется плавающая кнопка Home. Открытые и свёрнутые приложения остаются в разделе «Недавние».",
            settings_console_titlebar: "Показывать панель окна в консольном режиме",
            settings_console_titlebar_desc: "По умолчанию выключено для более чистой консоли. Включите, чтобы показывать заголовок с кнопками свернуть и закрыть.",
            console_home: "Меню Home",
            console_running_apps: "Запущенные приложения",
            console_no_running: "Нет открытых приложений",
            console_close: "Закрыть",
            console_switch: "Переключить",
            running_app: "Запущено",
            modal_switch_app: "Перейти к приложению",
            modal_close_app: "Закрыть приложение",
            modal_close: "Закрыть",
            modal_status: "Статус",
            gamepad_hint_apply: "Применить",
        },
        zh: {
            settings_title_controls: "控制",
            settings_desc_controls: "设置键盘和手柄的掌机式导航",
            settings_gamepad: "手柄",
            settings_gamepad_enabled: "启用手柄",
            settings_gamepad_enabled_desc: "使用 Xbox、PlayStation、Windows/Android 通用手柄以及 Steam Deck 或 Legion Go 控制整个界面。",
            settings_gamepad_preset: "按键布局",
            settings_gamepad_preset_desc: "自动识别 Xbox、PlayStation、Nintendo 和通用手柄。如果按键不匹配，请选择布局。",
            settings_gamepad_preset_auto: "自动",
            settings_gamepad_preset_generic: "通用",
            settings_gamepad_deadzone: "摇杆死区",
            settings_gamepad_deadzone_desc: "如果摇杆静止时指针自行移动，请增大此值。",
            settings_gamepad_repeat: "重复速度",
            settings_gamepad_repeat_desc: "按住方向时多久重复一次。",
            settings_gamepad_rumble: "振动",
            settings_gamepad_rumble_desc: "支持时在确认或返回时振动。",
            settings_gamepad_hints: "显示按键提示",
            settings_gamepad_hints_desc: "使用手柄时显示可用按键提示条。",
            settings_gamepad_status: "手柄状态",
            settings_gamepad_connection: "连接",
            settings_gamepad_none: "未连接手柄。按任意键以检测。",
            settings_gamepad_test: "测试振动",
            settings_gamepad_note: "在 Android 以及 Steam Deck、Legion Go 等掌机上，通过蓝牙或 USB 连接手柄并按任意键，浏览器即可检测。无需键盘或鼠标即可导航。",
            gamepad_hint_accept: "选择",
            gamepad_hint_back: "返回",
            gamepad_hint_scroll: "滚动",
            gamepad_hint_menu: "菜单",
            gamepad_hint_tabs: "标签页",
            gamepad_hint_desktop: "桌面",
            gamepad_hint_close: "关闭",
            gamepad_connected: "手柄已连接",
            gamepad_disconnected: "手柄已断开",
            settings_gamepad_swap: "交换确认 / 返回",
            settings_gamepad_swap_desc: "适用于 A/B 相反的 PSX/PS2 通用手柄或转接器。",
            gamepad_buttons_label: "按键",
            settings_console: "主机模式",
            settings_window_controls: "显示关闭和最小化按钮",
            settings_window_controls_desc: "关闭后隐藏窗口按钮。可通过主菜单管理应用。",
            settings_running_indicators: "显示运行中应用指示",
            settings_running_indicators_desc: "仍在运行（包括最小化）的应用显示绿点或圆环。",
            settings_console_hint: "隐藏任务栏后会出现悬浮的主页按钮。打开和最小化的应用仍在“最近使用”中。",
            settings_console_titlebar: "在主机模式显示窗口栏",
            settings_console_titlebar_desc: "默认关闭以保持主机界面简洁。开启后显示带有最小化和关闭按钮的标题栏。",
            console_home: "主菜单",
            console_running_apps: "运行中的应用",
            console_no_running: "没有打开的应用",
            console_close: "关闭",
            console_switch: "切换",
            running_app: "运行中",
            modal_switch_app: "转到应用",
            modal_close_app: "关闭应用",
            modal_close: "关闭",
            modal_status: "状态",
            gamepad_hint_apply: "应用",
        },
        ja: {
            settings_title_controls: "コントロール",
            settings_desc_controls: "キーボードとゲームパッドでコンソール風に操作",
            settings_gamepad: "ゲームパッド",
            settings_gamepad_enabled: "ゲームパッドを有効にする",
            settings_gamepad_enabled_desc: "Xbox、PlayStation、Windows/Android の汎用パッド、Steam Deck、Legion Go で画面全体を操作できます。",
            settings_gamepad_preset: "ボタン配置",
            settings_gamepad_preset_desc: "自動で Xbox、PlayStation、Nintendo、汎用パッドを検出します。ボタンが合わない場合は配置を選んでください。",
            settings_gamepad_preset_auto: "自動",
            settings_gamepad_preset_generic: "汎用",
            settings_gamepad_deadzone: "スティックのデッドゾーン",
            settings_gamepad_deadzone_desc: "スティックを離してもカーソルが動く場合は値を大きくしてください。",
            settings_gamepad_repeat: "リピート速度",
            settings_gamepad_repeat_desc: "方向を押し続けたときのリピート間隔です。",
            settings_gamepad_rumble: "振動",
            settings_gamepad_rumble_desc: "対応していれば決定や戻るで振動します。",
            settings_gamepad_hints: "ボタンヒントを表示",
            settings_gamepad_hints_desc: "ゲームパッド使用時に利用可能なボタンのバーを表示します。",
            settings_gamepad_status: "ゲームパッドの状態",
            settings_gamepad_connection: "接続",
            settings_gamepad_none: "ゲームパッドが接続されていません。ボタンを押して検出してください。",
            settings_gamepad_test: "振動をテスト",
            settings_gamepad_note: "Android や Steam Deck、Legion Go などの携帯機では、Bluetooth または USB で接続し、ボタンを押すとブラウザが検出します。キーボードやマウスなしで操作できます。",
            gamepad_hint_accept: "決定",
            gamepad_hint_back: "戻る",
            gamepad_hint_scroll: "スクロール",
            gamepad_hint_menu: "メニュー",
            gamepad_hint_tabs: "タブ",
            gamepad_hint_desktop: "デスクトップ",
            gamepad_hint_close: "閉じる",
            gamepad_connected: "ゲームパッド接続",
            gamepad_disconnected: "ゲームパッド切断",
            settings_gamepad_swap: "決定と戻るを入れ替え",
            settings_gamepad_swap_desc: "A と B が逆の PSX/PS2 汎用パッドやアダプターに有効です。",
            gamepad_buttons_label: "ボタン",
            settings_console: "コンソールモード",
            settings_window_controls: "閉じる・最小化ボタンを表示",
            settings_window_controls_desc: "オフにするとウィンドウのボタンを隠します。アプリはホームメニューから管理できます。",
            settings_running_indicators: "実行中アプリのインジケーターを表示",
            settings_running_indicators_desc: "最小化中でも動作中のアプリに緑の点またはリングを表示します。",
            settings_console_hint: "タスクバーを隠すとフローティングのホームボタンが表示されます。開いているアプリと最小化したアプリは「最近使用」に残ります。",
            settings_console_titlebar: "コンソールモードでウィンドウバーを表示",
            settings_console_titlebar_desc: "既定ではオフで、すっきりしたコンソールになります。オンにすると最小化と閉じるボタン付きのタイトルバーを表示します。",
            console_home: "ホームメニュー",
            console_running_apps: "実行中のアプリ",
            console_no_running: "開いているアプリはありません",
            console_close: "閉じる",
            console_switch: "切り替え",
            running_app: "実行中",
            modal_switch_app: "アプリに戻る",
            modal_close_app: "アプリを終了",
            modal_close: "閉じる",
            modal_status: "状態",
            gamepad_hint_apply: "適用",
        }
    };

    try {
        Object.keys(GP_I18N).forEach(function (lang) {
            if (translations[lang]) Object.assign(translations[lang], GP_I18N[lang]);
        });
    } catch (e) {
        console.warn('⚠️ No se pudieron fusionar las traducciones de controles:', e);
    }

    function tr(key) {
        try { return t(key); } catch (e) { return (GP_I18N.es && GP_I18N.es[key]) || key; }
    }

    let enabled = true;
    let preset = 'auto';
    let swapButtons = false;
    let deadzone = 0.20;
    let repeatRate = 90;
    let rumbleEnabled = true;
    let hintsEnabled = true;
    let activePad = null;
    let previousButtons = [];
    let previousCombo = false;
    let repeatState = { dir: null, next: 0 };
    let pageState = { up: 0, down: 0, stick: 0 };
    let hudTimer = null;
    let lastLiveUpdate = 0;
    let padName = '';

    function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    function padList() {
        try {
            const list = navigator.getGamepads ? navigator.getGamepads() : [];
            return Array.from(list || []).filter(function (pad) { return pad && pad.connected; });
        } catch (e) {
            return [];
        }
    }

    function buttonValue(pad, index) {
        const button = pad && pad.buttons ? pad.buttons[index] : null;
        if (!button) return 0;
        if (typeof button === 'object') return button.pressed ? 1 : (button.value || 0);
        return button ? 1 : 0;
    }

    function pressed(pad, index) {
        return buttonValue(pad, index) > 0.5;
    }

    function axis(pad, index) {
        if (!pad || !pad.axes || !Number.isFinite(pad.axes[index])) return 0;
        return pad.axes[index];
    }

    function buttonMap(pad) {
        const id = String((pad && pad.id) || '').toLowerCase();
        const isNintendo = /switch|nintendo|joy-con|pro controller/.test(id);
        let map = { accept: 0, back: 1, lb: 4, rb: 5, start: 9, select: 8, guide: 16 };

        if (preset === 'nintendo' || (preset === 'auto' && isNintendo)) {
            map.accept = 1;
            map.back = 0;
        }
        if (swapButtons) {
            const accept = map.accept;
            map.accept = map.back;
            map.back = accept;
        }
        return map;
    }

    function direction(pad) {
        let dx = 0;
        let dy = 0;

        if (pressed(pad, 12)) dy = -1;
        else if (pressed(pad, 13)) dy = 1;
        if (pressed(pad, 14)) dx = -1;
        else if (pressed(pad, 15)) dx = 1;

        if (dx === 0 && dy === 0) {
            const ax = axis(pad, 0);
            const ay = axis(pad, 1);
            if (Math.abs(ax) > deadzone || Math.abs(ay) > deadzone) {
                if (Math.abs(ax) >= Math.abs(ay)) dx = ax > 0 ? 1 : -1;
                else dy = ay > 0 ? 1 : -1;
            }
        }

        if (dx === 0 && dy === 0 && pad.axes && pad.axes.length >= 8) {
            const hx = axis(pad, 6);
            const hy = axis(pad, 7);
            if (Math.abs(hx) > deadzone || Math.abs(hy) > deadzone) {
                if (Math.abs(hx) >= Math.abs(hy)) dx = hx > 0 ? 1 : -1;
                else dy = hy > 0 ? 1 : -1;
            }
        }

        if (dy < 0) return 'up';
        if (dy > 0) return 'down';
        if (dx < 0) return 'left';
        if (dx > 0) return 'right';
        return null;
    }

    function syntheticKey(key) {
        try {
            document.dispatchEvent(new KeyboardEvent('keydown', {
                key: key,
                code: key,
                bubbles: true,
                cancelable: true
            }));
        } catch (e) {
            console.warn('No se pudo simular tecla:', key, e);
        }
    }

    function isStartupVisible() {
        const screen = document.getElementById('startupScreen');
        return !!screen && !screen.classList.contains('hidden') && screen.style.display !== 'none';
    }

    function isEulaOpen() {
        const eula = document.getElementById('eulaModal');
        return !!eula && eula.classList.contains('active');
    }

    function isDialogActive(id) {
        const el = document.getElementById(id);
        return !!el && el.classList.contains('active');
    }

    function escapeHtml(text) {
        return String(text).replace(/[&<>"']/g, function (ch) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
        });
    }

    function showHud(action) {
        if (!hintsEnabled) return;
        // Dentro de una app el driver nativo muestra el panel compacto;
        // no tapar el juego con la barra de ayuda.
        if (typeof taskManager !== 'undefined' && taskManager && taskManager.activeWindowId) return;
        const hud = document.getElementById('gamepadHud');
        if (!hud) return;

        const name = padName || 'Gamepad';
        let keys = '';

        if (isStartupVisible()) {
            keys = '<span class="gp-key"><b>A</b>' + tr('gamepad_hint_accept') + '</span>';
        } else if (isEulaOpen()) {
            keys = '<span class="gp-key"><b>A</b>' + tr('gamepad_hint_accept') + '</span>' +
                '<span class="gp-key"><b>B</b>' + tr('gamepad_hint_close') + '</span>';
        } else if (isSettingsOpen) {
            keys = '<span class="gp-key"><b>A</b>' + tr('gamepad_hint_accept') + '</span>' +
                '<span class="gp-key"><b>B</b>' + tr('gamepad_hint_back') + '</span>' +
                '<span class="gp-key"><b>LB/RB</b>' + tr('gamepad_hint_tabs') + '</span>' +
                '<span class="gp-key"><b>START</b>' + tr('gamepad_hint_apply') + '</span>';
        } else if (isMenuOpen) {
            keys = '<span class="gp-key"><b>A</b>' + tr('gamepad_hint_accept') + '</span>' +
                '<span class="gp-key"><b>B</b>' + tr('gamepad_hint_back') + '</span>';
        } else if (taskManager.activeWindowId) {
            keys = '<span class="gp-key"><b>HOME / START+SELECT</b>' + tr('gamepad_hint_desktop') + '</span>';
        } else if (isSearchActive || (document.getElementById('launcher') && document.getElementById('launcher').classList.contains('open'))) {
            keys = '<span class="gp-key"><b>A</b>' + tr('gamepad_hint_accept') + '</span>' +
                '<span class="gp-key"><b>B</b>' + tr('gamepad_hint_back') + '</span>';
        } else {
            keys = '<span class="gp-key"><b>A</b>' + tr('gamepad_hint_accept') + '</span>' +
                '<span class="gp-key"><b>B</b>' + tr('gamepad_hint_back') + '</span>' +
                '<span class="gp-key"><b>LB/RB</b>' + tr('gamepad_hint_scroll') + '</span>' +
                '<span class="gp-key"><b>START</b>' + tr('gamepad_hint_menu') + '</span>';
        }

        hud.innerHTML = '<span class="gp-name">🎮 ' + escapeHtml(name) + '</span>' + keys;
        hud.classList.add('show');
        if (hudTimer) clearTimeout(hudTimer);
        hudTimer = setTimeout(function () { hud.classList.remove('show'); }, 2600);
        if (action) document.body.classList.add('gamepad-mode');
    }

    function rumble(strength, duration) {
        if (!rumbleEnabled || !activePad) return;
        try {
            const actuator = activePad.vibrationActuator;
            if (actuator && typeof actuator.playEffect === 'function') {
                actuator.playEffect('dual-rumble', {
                    duration: duration || 70,
                    strongMagnitude: strength || 0.35,
                    weakMagnitude: strength || 0.35
                }).catch(function () {});
            } else if (activePad.hapticActuators && activePad.hapticActuators[0]) {
                const haptic = activePad.hapticActuators[0];
                if (typeof haptic.pulse === 'function') haptic.pulse(strength || 0.35, duration || 70);
            }
        } catch (e) { /* sin vibración */ }
    }

    function eulaAction(action) {
        const agree = document.getElementById('eulaAgree');
        const disagree = document.getElementById('eulaDisagree');
        if (!agree) return;

        if (action === 'left' || action === 'right' || action === 'up' || action === 'down') {
            const target = document.activeElement === disagree ? agree : disagree;
            if (target) target.focus();
            return;
        }
        if (action === 'accept') {
            const target = document.activeElement === disagree ? disagree : agree;
            target.click();
            return;
        }
        if (action === 'back') {
            if (disagree) disagree.focus();
        }
    }

    function startupAction(action) {
        const start = document.getElementById('startButton');
        const about = document.getElementById('aboutStartupButton');
        if (!start) return;

        if (action === 'up' || action === 'down' || action === 'left' || action === 'right') {
            const current = document.activeElement === about ? about : start;
            const target = current === start ? about : start;
            if (target) {
                target.focus();
                try { target.scrollIntoView({ block: 'nearest' }); } catch (e) {}
            }
            return;
        }
        if (action === 'accept') {
            const target = (document.activeElement === about) ? about : start;
            if (target) target.click();
        }
    }

    function settingsAction(action) {
        if (action === 'up') {
            if (settingsFocusArea === 'tabs') settingsSwitchTab(-1);
            else settingsMoveControl(-1);
            return;
        }
        if (action === 'down') {
            if (settingsFocusArea === 'tabs') settingsSwitchTab(1);
            else settingsMoveControl(1);
            return;
        }
        if (action === 'left') {
            if (settingsFocusArea === 'tabs') settingsSwitchTab(-1);
            else settingsAdjustControl(-1);
            return;
        }
        if (action === 'right') {
            if (settingsFocusArea === 'tabs') settingsSwitchTab(1);
            else settingsAdjustControl(1);
            return;
        }
        if (action === 'accept') {
            if (settingsFocusArea === 'tabs') {
                settingsFocusArea = 'content';
                settingsControlIndex = 0;
                updateSettingsFocus();
                playNavSound();
            } else {
                settingsActivateControl();
            }
            return;
        }
        if (action === 'back') {
            if (settingsFocusArea === 'content') {
                settingsFocusArea = 'tabs';
                updateSettingsFocus();
                playNavSound();
            } else {
                hideSettings();
                playNavSound();
            }
            return;
        }
        if (action === 'shoulderLeft') {
            settingsSwitchTab(-1);
            return;
        }
        if (action === 'shoulderRight') {
            settingsSwitchTab(1);
            return;
        }
        if (action === 'pageUp') {
            settingsScrollBy(-Math.max(220, (document.querySelector('.settings-content') || {}).clientHeight * 0.8 || 220));
            return;
        }
        if (action === 'pageDown') {
            settingsScrollBy(Math.max(220, (document.querySelector('.settings-content') || {}).clientHeight * 0.8 || 220));
            return;
        }
        if (action === 'menu') {
            applySettings();
            return;
        }
        if (action === 'view') {
            hideSettings();
            return;
        }
    }

    function dialogKey(action) {
        if (action === 'left' || action === 'shoulderLeft') syntheticKey('ArrowLeft');
        else if (action === 'right' || action === 'shoulderRight') syntheticKey('ArrowRight');
        else if (action === 'up') syntheticKey('ArrowUp');
        else if (action === 'down') syntheticKey('ArrowDown');
        else if (action === 'accept') syntheticKey('Enter');
        else if (action === 'back') syntheticKey('Escape');
    }

    const actionLog = [];
    function handleAction(action) {
        try {
            actionLog.push({
                action: action,
                area: (typeof settingsFocusArea !== 'undefined') ? settingsFocusArea : null,
                time: Date.now()
            });
            if (actionLog.length > 30) actionLog.shift();
        } catch (e) {}
        try { keyboardEnabled = true; } catch (e) {}
        document.body.classList.add('gamepad-mode');
        showHud(action);

        if (action === 'accept' || action === 'back') {
            rumble(action === 'accept' ? 0.4 : 0.25, 70);
        }

        if (isEulaOpen()) {
            eulaAction(action);
            return;
        }

        if (isStartupVisible()) {
            startupAction(action);
            return;
        }

        if (isSettingsOpen) {
            settingsAction(action);
            return;
        }

        if (isDialogActive('shutdownConfirm') || isDialogActive('uninstallConfirm')) {
            dialogKey(action);
            return;
        }

        if (isDialogActive('neuroDialogOverlay')) {
            if (action === 'accept') {
                const focused = document.activeElement;
                const confirm = document.getElementById('neuroDialogConfirm');
                if (focused && typeof focused.click === 'function' && focused !== document.body) {
                    focused.click();
                } else if (confirm) {
                    confirm.click();
                }
            } else {
                dialogKey(action);
            }
            return;
        }

        if (isModalOpen) {
            dialogKey(action);
            return;
        }

        const profileWindow = document.getElementById('profileWindow');
        if (profileWindow && profileWindow.classList.contains('active')) {
            if (action === 'back' || action === 'menu' || action === 'aux1') {
                syntheticKey('Escape');
            }
            return;
        }

        const launcherOpen = (function () {
            const launcher = document.getElementById('launcher');
            return !!launcher && launcher.classList.contains('open');
        })();

        if (isSearchActive || launcherOpen) {
            if (launcherOpen) isSearchActive = true;
            if (action === 'accept') syntheticKey('Enter');
            else if (action === 'back') syntheticKey('Escape');
            else if (action === 'up') syntheticKey('ArrowUp');
            else if (action === 'down') syntheticKey('ArrowDown');
            else if (action === 'left') syntheticKey('ArrowLeft');
            else if (action === 'right') syntheticKey('ArrowRight');
            else if (action === 'pageUp' || action === 'shoulderLeft') syntheticKey('PageUp');
            else if (action === 'pageDown' || action === 'shoulderRight') syntheticKey('PageDown');
            return;
        }

        if (isMenuOpen) {
            if (action === 'accept') syntheticKey('Enter');
            else if (action === 'back') syntheticKey('Escape');
            else if (action === 'up') syntheticKey('ArrowUp');
            else if (action === 'down') syntheticKey('ArrowDown');
            else if (action === 'left') syntheticKey('ArrowLeft');
            else if (action === 'right') syntheticKey('ArrowRight');
            else if (action === 'pageUp' || action === 'shoulderLeft') syntheticKey('PageUp');
            else if (action === 'pageDown' || action === 'shoulderRight') syntheticKey('PageDown');
            return;
        }

        if (taskManager.activeWindowId) {
            if (action === 'home' || action === 'menuCombo') {
                showDesktop();
            }
            return;
        }

        // Cerrar el aviso de Aura más reciente con B antes de salir de la pantalla.
        if (action === 'back') {
            const stack = document.getElementById('auraToastStack');
            if (stack && stack.lastElementChild) {
                const close = stack.lastElementChild.querySelector('.aura-toast-close');
                if (close) {
                    close.click();
                    return;
                }
            }
        }

        switch (action) {
            case 'accept':
                syntheticKey('Enter');
                break;
            case 'back':
                syntheticKey('Escape');
                break;
            case 'up':
                syntheticKey('ArrowUp');
                break;
            case 'down':
                syntheticKey('ArrowDown');
                break;
            case 'left':
                syntheticKey('ArrowLeft');
                break;
            case 'right':
                syntheticKey('ArrowRight');
                break;
            case 'pageUp':
            case 'shoulderLeft':
                syntheticKey('PageUp');
                break;
            case 'pageDown':
            case 'shoulderRight':
                syntheticKey('PageDown');
                break;
            case 'home':
                if (typeof goHome === 'function') goHome();
                break;
            case 'menu':
                if (typeof toggleMenu === 'function') toggleMenu();
                break;
            case 'view':
                if (typeof toggleLauncher === 'function') toggleLauncher();
                break;
            case 'aux1':
                if (typeof openNeuroScreening === 'function') openNeuroScreening();
                break;
            case 'aux2':
                if (typeof openAuraApp === 'function') openAuraApp();
                break;
            case 'menuCombo':
                if (typeof goHome === 'function') goHome();
                break;
        }
    }

    function processPad(pad) {
        const map = buttonMap(pad);
        const currentDir = direction(pad);
        const now = performance.now();

        if (currentDir) {
            if (repeatState.dir !== currentDir) {
                repeatState.dir = currentDir;
                repeatState.next = now + 260;
                handleAction(currentDir);
            } else if (now >= repeatState.next) {
                repeatState.next = now + repeatRate;
                handleAction(currentDir);
            }
        } else {
            repeatState.dir = null;
        }

        const edgeButtons = [
            [map.accept, 'accept'],
            [map.back, 'back'],
            [2, 'aux1'],
            [3, 'aux2'],
            [map.start, 'menu'],
            [map.select, 'view'],
            [map.guide, 'home']
        ];

        edgeButtons.forEach(function (entry) {
            const index = entry[0];
            if (index === undefined || index === null) return;
            if (pressed(pad, index) && !previousButtons[index]) {
                handleAction(entry[1]);
            }
        });

        const leftShoulder = pressed(pad, map.lb) || pressed(pad, 6);
        const rightShoulder = pressed(pad, map.rb) || pressed(pad, 7);
        const previousLeftShoulder = !!previousButtons[map.lb] || !!previousButtons[6];
        const previousRightShoulder = !!previousButtons[map.rb] || !!previousButtons[7];

        if (leftShoulder) {
            if (!previousLeftShoulder || now >= pageState.up) {
                pageState.up = now + repeatRate * 1.5;
                handleAction('shoulderLeft');
            }
        } else {
            pageState.up = 0;
        }
        if (rightShoulder) {
            if (!previousRightShoulder || now >= pageState.down) {
                pageState.down = now + repeatRate * 1.5;
                handleAction('shoulderRight');
            }
        } else {
            pageState.down = 0;
        }

        // Stick derecho: desplazamiento de página (útil en ajustes y listas).
        const rightY = axis(pad, 3);
        if (Math.abs(rightY) > 0.7) {
            if (now >= pageState.stick) {
                pageState.stick = now + repeatRate * 1.5;
                handleAction(rightY < 0 ? 'pageUp' : 'pageDown');
            }
        } else {
            pageState.stick = 0;
        }

        const combo = pressed(pad, map.start) && pressed(pad, map.select);
        if (combo && !previousCombo && taskManager.activeWindowId) {
            handleAction('menuCombo');
        }
        previousCombo = combo;

        if (now - lastLiveUpdate > 150) {
            lastLiveUpdate = now;
            const live = document.getElementById('gamepadLive');
            if (live) {
                const pressedList = [];
                (pad.buttons || []).forEach(function (button, index) {
                    if (button && (button.pressed || button.value > 0.5)) pressedList.push(index);
                });
                live.textContent = pressedList.length ? (tr('gamepad_buttons_label') + ': ' + pressedList.join(' · ')) : '';
            }
        }

        previousButtons = (pad.buttons || []).map(function (button) {
            return !!(button && (button.pressed || button.value > 0.5));
        });
    }

    function updateStatusUI() {
        const status = document.getElementById('gamepadStatus');
        const list = padList();
        if (status) {
            if (list.length > 0) {
                const names = list.map(function (pad) {
                    return String(pad.id || 'Gamepad').replace(/\([^)]*\)/g, '').trim() || 'Gamepad';
                });
                status.textContent = tr('gamepad_connected') + ': ' + names.join(' · ') +
                    ' · ' + (list[0].mapping || 'non-standard');
            } else {
                status.textContent = tr('settings_gamepad_none');
            }
        }
        const live = document.getElementById('gamepadLive');
        if (live && list.length === 0) live.textContent = '';
    }

    function configure(settings) {
        const cfg = settings || {};
        enabled = cfg.gamepadEnabled !== false;
        preset = cfg.gamepadPreset || 'auto';
        swapButtons = cfg.gamepadSwap === true;
        deadzone = clamp((Number(cfg.gamepadDeadzone) || 20) / 100, 0.08, 0.5);
        repeatRate = clamp(Number(cfg.gamepadRepeat) || 90, 40, 400);
        rumbleEnabled = cfg.gamepadRumble !== false;
        hintsEnabled = cfg.gamepadHints !== false;
        updateStatusUI();
        if (!enabled) {
            const hud = document.getElementById('gamepadHud');
            if (hud) hud.classList.remove('show');
            document.body.classList.remove('gamepad-mode');
        }
    }

    function testRumble() {
        if (!activePad) activePad = padList()[0] || null;
        rumble(0.6, 220);
    }

    function handleConnected(pad) {
        activePad = pad;
        padName = String(pad.id || 'Gamepad').replace(/\([^)]*\)/g, '').trim() || 'Gamepad';
        previousButtons = [];
        repeatState = { dir: null, next: 0 };
        pageState = { up: 0, down: 0, stick: 0 };
        previousCombo = false;
        updateStatusUI();
        console.log('🎮 Mando conectado:', pad.id, '· mapping:', pad.mapping);
    }

    function loop() {
        try {
            const list = padList();
            const current = activePad
                ? list.find(function (pad) { return pad.index === activePad.index; })
                : null;

            if (!current) {
                if (list.length > 0) {
                    handleConnected(list[0]);
                } else if (activePad) {
                    activePad = null;
                    updateStatusUI();
                }
            } else {
                // Mantener el mismo índice aunque el navegador devuelva un
                // objeto Gamepad nuevo; así no se reinicia el estado de botones.
                activePad = current;
            }

            if (enabled && activePad && activePad.connected) processPad(activePad);
        } catch (e) { /* no romper el bucle */ }
        requestAnimationFrame(loop);
    }

    function init() {
        configure(getSafeJSON('wineboxSettings', {}) || {});
        updateStatusUI();

        window.addEventListener('gamepadconnected', function (event) {
            handleConnected(event.gamepad);
        });

        window.addEventListener('gamepaddisconnected', function (event) {
            if (activePad && event.gamepad && activePad.index === event.gamepad.index) {
                activePad = null;
                updateStatusUI();
                const hud = document.getElementById('gamepadHud');
                if (hud) {
                    hud.innerHTML = '<span class="gp-name">🎮 ' + tr('gamepad_disconnected') + '</span>';
                    hud.classList.add('show');
                    setTimeout(function () { hud.classList.remove('show'); }, 2200);
                }
            }
        });

        const rumbleTest = document.getElementById('gamepadRumbleTest');
        if (rumbleTest) rumbleTest.addEventListener('click', testRumble);

        document.addEventListener('mousedown', function () {
            document.body.classList.remove('gamepad-mode');
        });
        document.addEventListener('touchstart', function () {
            document.body.classList.remove('gamepad-mode');
        }, { passive: true });
        document.addEventListener('keydown', function (event) {
            if (event.isTrusted) document.body.classList.remove('gamepad-mode');
        });

        requestAnimationFrame(loop);
        console.log('🎮 Soporte de mandos listo');
    }

    window.WineboxGamepad = {
        configure: configure,
        testRumble: testRumble,
        status: function () {
            return padList().map(function (pad) {
                return { id: pad.id, mapping: pad.mapping, index: pad.index };
            });
        },
        actions: function () { return actionLog.slice(); }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
