// 全局变量
let contentData = {};
let passwordMapping = {};
let isEditMode = false;
let currentEditId = null;
const ADMIN_PASSWORD = 'admin123'; // 管理员密码
let adminSessionStartTime = null;
const ADMIN_SESSION_TIMEOUT = 30 * 60 * 1000; // 30分钟

// DOM元素
const loginContainer = document.getElementById('login-container');
const contentContainer = document.getElementById('content-container');
const passwordForm = document.getElementById('password-form');
const passwordInput = document.getElementById('password');
const errorMessage = document.getElementById('error-message');

// 管理员相关DOM元素
const adminEntryBtn = document.getElementById('admin-entry-btn');
const adminLoginContainer = document.getElementById('admin-login-container');
const adminPanelContainer = document.getElementById('admin-panel-container');
const adminLoginForm = document.getElementById('admin-login-form');
const adminPassword = document.getElementById('admin-password');
const adminErrorMessage = document.getElementById('admin-error-message');
const adminBackBtn = document.getElementById('admin-back-btn');
const adminLogoutBtn = document.getElementById('admin-logout-btn');
const adminBackToLoginBtn = document.getElementById('admin-back-to-login-btn');
const createContentForm = document.getElementById('create-content-form');
const contentList = document.getElementById('content-list');
const editContentForm = document.getElementById('edit-content-form');
const editContentTitle = document.getElementById('edit-content-title');
const editContentText = document.getElementById('edit-content-text');
const cancelEditBtn = document.getElementById('cancel-edit-btn');
const deleteContentBtn = document.getElementById('delete-content-btn');
const adminErrorPanelMessage = document.getElementById('admin-error-panel-message');
const adminSuccessMessage = document.getElementById('admin-success-message');

// DOMContentLoaded事件监听器
document.addEventListener('DOMContentLoaded', function() {
    // 初始化数据
    initializeData();
    

    
    // 输入框聚焦事件
    passwordInput.addEventListener('focus', function() {
        passwordInput.classList.remove('error');
        errorMessage.textContent = '';
    });
    
    // 登录表单提交事件
    passwordForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const password = passwordInput.value.trim();
        
        if (passwordMapping[password]) {
            // 登录成功
            showContent(passwordMapping[password]);
            passwordInput.value = '';
            errorMessage.textContent = '';
        } else {
            // 登录失败
            errorMessage.textContent = 'Invalid password. Please try again.';
            passwordInput.classList.add('error');
            passwordInput.focus();
        }
    });
    
    // 添加一个隐藏的重置功能，用于清除损坏的数据
    document.addEventListener('keydown', function(e) {
        // 按Ctrl+Shift+R重置localStorage数据
        if (e.ctrlKey && e.shiftKey && e.key === 'R') {
            if (confirm('Are you sure you want to reset all data? This action cannot be undone.')) {
                // 重置所有数据
                localStorage.removeItem('contentData');
                localStorage.removeItem('passwordMapping');
                
                // 重新初始化数据
                initializeData();
                
                // 显示成功消息
                alert('Data reset successfully! Please refresh the page.');
            }
        }
    });
    
    // 密码输入框键盘事件
    passwordInput.addEventListener('keydown', function(e) {
        // ESC键清空输入
        if (e.key === 'Escape') {
            passwordInput.value = '';
            passwordInput.classList.remove('error');
            errorMessage.textContent = '';
        }
    });
    
    // 返回按钮事件
    const backButtons = document.querySelectorAll('.back-btn');
    backButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            contentContainer.classList.add('hidden');
            loginContainer.classList.remove('hidden');
            errorMessage.textContent = '';
            passwordInput.focus();
        });
    });
    
    // 管理员功能
    if (adminEntryBtn) {
        // 管理员入口按钮点击事件
        adminEntryBtn.addEventListener('click', function() {
            loginContainer.classList.add('hidden');
            adminLoginContainer.classList.remove('hidden');
        });
        
        // 管理员登录表单提交事件
        adminLoginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const password = adminPassword.value.trim();
            
            if (password === ADMIN_PASSWORD) {
                // 管理员登录成功
                adminLoginContainer.classList.add('hidden');
                adminErrorMessage.textContent = '';
                adminPanelContainer.classList.remove('hidden');
                adminPassword.value = '';
                
                // 记录管理员会话开始时间
                adminSessionStartTime = Date.now();
                
                // 加载内容列表
                loadContentList();
            } else {
                // 管理员登录失败
                adminErrorMessage.textContent = 'Invalid admin password. Please try again.';
                adminPassword.classList.add('error');
                adminPassword.focus();
            }
        });
        
        // 管理员返回按钮事件
        adminBackBtn.addEventListener('click', function() {
            adminLoginContainer.classList.add('hidden');
            loginContainer.classList.remove('hidden');
            adminErrorMessage.textContent = '';
        });
        
        // 管理员登出按钮事件
        adminLogoutBtn.addEventListener('click', function() {
            adminPanelContainer.classList.add('hidden');
            loginContainer.classList.remove('hidden');
        });
        
        // 管理员返回登录按钮事件
        adminBackToLoginBtn.addEventListener('click', function() {
            adminPanelContainer.classList.add('hidden');
            loginContainer.classList.remove('hidden');
        });
    }
});

// 初始化数据
function initializeData() {
    // 从localStorage获取数据
    const savedContentData = localStorage.getItem('contentData');
    const savedPasswordMapping = localStorage.getItem('passwordMapping');
    
    if (savedContentData) {
        const parsedContentData = JSON.parse(savedContentData);
        // 确保contentData是一个对象，避免数组导致的覆盖问题
        contentData = typeof parsedContentData === 'object' && parsedContentData !== null && !Array.isArray(parsedContentData) ? parsedContentData : {};
    } else {
        // 默认内容数据
        contentData = {
            '1': {
                'id': '1',
                'title': 'Birthday Wishes',
                'text': '亲爱的朋友，祝你生日快乐！🎂\n\n在这个特别的日子里，愿你的生活充满阳光和欢笑，所有的梦想都能成真！\n\n感谢有你在我生命中，希望我们的友谊地久天长。\n\n每一个生日都是新的开始，新的祝福，新的希望。'
            }
        };
    }
    
    if (savedPasswordMapping) {
        const parsedPasswordMapping = JSON.parse(savedPasswordMapping);
        // 确保passwordMapping是一个对象
        passwordMapping = typeof parsedPasswordMapping === 'object' && parsedPasswordMapping !== null && !Array.isArray(parsedPasswordMapping) ? parsedPasswordMapping : {};
    } else {
        // 默认密码映射
        passwordMapping = {
            'test123': '1'
        };
    }
}

// 显示内容
function showContent(contentId) {
    const content = contentData[contentId];
    if (!content) return;
    
    // 创建内容元素
    const contentElement = document.createElement('div');
    contentElement.className = 'content';
    contentElement.innerHTML = `
        <h2>${content.title}</h2>
        <p>${content.text.replace(/\n/g, '</p><p>')}</p>
        <button id="back-btn" class="btn">返回</button>
    `;
    
    // 清空内容容器
    contentContainer.innerHTML = '';
    
    // 添加内容到容器
    contentContainer.appendChild(contentElement);
    
    // 显示内容容器，隐藏登录容器
    loginContainer.classList.add('hidden');
    contentContainer.classList.remove('hidden');
    
    // 返回按钮事件
    const backBtn = document.getElementById('back-btn');
    if (backBtn) {
        backBtn.addEventListener('click', function() {
            contentContainer.classList.add('hidden');
            loginContainer.classList.remove('hidden');
            passwordInput.value = '';
        });
    }
}

// 删除内容
function deleteContent(contentId, password) {
    if (!contentId || !password) return;
    
    // 确保数据是对象类型
    if (typeof contentData !== 'object' || contentData === null) {
        contentData = {};
    }
    if (typeof passwordMapping !== 'object' || passwordMapping === null) {
        passwordMapping = {};
    }
    
    // 确认删除
    if (confirm('Are you sure you want to delete this content?')) {
        // 从数据中删除
        delete contentData[contentId];
        delete passwordMapping[password];
        
        // 保存数据
        saveData();
        
        // 重新加载内容列表
        loadContentList();
        
        // 显示成功消息
        if (adminSuccessMessage) {
            adminSuccessMessage.textContent = 'Content deleted successfully!';
            adminSuccessMessage.style.display = 'block';
            setTimeout(() => {
                adminSuccessMessage.style.display = 'none';
            }, 3000);
        }
    }
}

// 加载内容列表
function loadContentList() {
    if (!contentList) return;
    
    // 清空现有列表
    contentList.innerHTML = '';
    
    // 添加内容列表项
    Object.keys(passwordMapping).forEach(password => {
        const contentId = passwordMapping[password];
        const content = contentData[contentId];
        
        if (content) {
            const listItem = document.createElement('li');
            listItem.className = 'content-list-item';
            listItem.innerHTML = `
                <div class="content-item-info">
                    <strong>${content.title}</strong>
                    <span class="password-display">Password: ${password}</span>
                </div>
                <div class="content-item-actions">
                    <button class="edit-btn" data-password="${password}">Edit</button>
                    <button class="delete-btn" data-password="${password}">Delete</button>
                </div>
            `;
            
            contentList.appendChild(listItem);
        }
    });
    
    // 添加事件监听器
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const password = this.getAttribute('data-password');
            const contentId = passwordMapping[password];
            editContent(contentId, password);
        });
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const password = this.getAttribute('data-password');
            const contentId = passwordMapping[password];
            deleteContent(contentId, password);
        });
    });
}

// 保存数据到localStorage
function saveData() {
    // 确保contentData始终是对象类型，防止数组导致的内容覆盖
    if (!contentData || typeof contentData !== 'object' || Array.isArray(contentData)) {
        contentData = {};
    }
    
    // 确保passwordMapping始终是对象类型
    if (!passwordMapping || typeof passwordMapping !== 'object' || Array.isArray(passwordMapping)) {
        passwordMapping = {};
    }
    
    localStorage.setItem('contentData', JSON.stringify(contentData));
    localStorage.setItem('passwordMapping', JSON.stringify(passwordMapping));
}

// 创建新内容
if (createContentForm) {
    createContentForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // 获取表单数据
        const newContentTitle = document.getElementById('content-title').value;
        const newContentText = document.getElementById('content-text').value;
        const newContentPassword = document.getElementById('new-password').value;
        
        // 验证密码是否已存在
        if (typeof passwordMapping === 'object' && passwordMapping !== null && passwordMapping[newContentPassword]) {
            alert('Password already exists');
            return;
        }
        
        // 创建新的内容ID
        let maxId = 0;
        // 遍历所有现有ID，找到最大的ID
        for (const key in contentData) {
            if (contentData.hasOwnProperty(key)) {
                const idNum = parseInt(key, 10);
                if (!isNaN(idNum) && idNum > maxId) {
                    maxId = idNum;
                }
            }
        }
        const newContentId = (maxId + 1).toString();
        
        // 创建新内容
        contentData[newContentId] = {
            'id': newContentId,
            'title': newContentTitle,
            'text': newContentText
        };
        
        // 添加密码映射
        passwordMapping[newContentPassword] = newContentId;
        
        // 保存数据
        saveData();
        
        // 重置表单
        createContentForm.reset();
        
        // 重新加载内容列表
        loadContentList();
        
        // 显示成功消息
        const adminSuccessMessage = document.getElementById('admin-success-message');
        if (adminSuccessMessage) {
            adminSuccessMessage.textContent = 'Content created successfully!';
            adminSuccessMessage.style.display = 'block';
            setTimeout(() => {
                adminSuccessMessage.style.display = 'none';
            }, 3000);
        }
    });
}

// 编辑内容
function editContent(contentId, password) {
    const content = contentData[contentId];
    if (!content) return;
    
    // 获取编辑内容区域元素
    const editContentSection = document.getElementById('edit-content-section');
    
    // 显示编辑表单，隐藏其他部分
    if (editContentSection) {
        // 隐藏管理员面板的其他部分
        document.getElementById('create-content-section').classList.add('hidden');
        document.getElementById('manage-content-section').classList.add('hidden');
        
        // 显示编辑表单
        editContentSection.classList.remove('hidden');
    }
    
    // 填充表单数据
    editContentTitle.value = content.title;
    editContentText.value = content.text;
    
    // 保存当前编辑的ID和密码
    currentEditId = contentId;
    isEditMode = true;
}

// 编辑内容表单提交
if (editContentForm) {
    editContentForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (!isEditMode || !currentEditId) return;
        
        // 获取表单数据
        const updatedTitle = editContentTitle.value;
        const updatedText = editContentText.value;
        
        // 更新内容
        contentData[currentEditId] = {
            'id': currentEditId,
            'title': updatedTitle,
            'text': updatedText
        };
        
        // 保存数据
        saveData();
        
        // 重置状态
        isEditMode = false;
        currentEditId = null;
        
        // 隐藏编辑内容区域，显示其他部分
        const editContentSection = document.getElementById('edit-content-section');
        if (editContentSection) {
            editContentSection.classList.add('hidden');
            // 显示管理员面板的其他部分
            document.getElementById('create-content-section').classList.remove('hidden');
            document.getElementById('manage-content-section').classList.remove('hidden');
        }
        
        // 重新加载内容列表
        loadContentList();
        
        // 显示成功消息
        if (adminSuccessMessage) {
            adminSuccessMessage.textContent = 'Content updated successfully!';
            adminSuccessMessage.style.display = 'block';
            setTimeout(() => {
                adminSuccessMessage.style.display = 'none';
            }, 3000);
        }
    });
    
    // 取消编辑
    if (cancelEditBtn) {
        cancelEditBtn.addEventListener('click', function() {
            // 重置状态
            isEditMode = false;
            currentEditId = null;
            
            // 隐藏编辑内容区域，显示其他部分
            const editContentSection = document.getElementById('edit-content-section');
            if (editContentSection) {
                editContentSection.classList.add('hidden');
                // 显示管理员面板的其他部分
                document.getElementById('create-content-section').classList.remove('hidden');
                document.getElementById('manage-content-section').classList.remove('hidden');
            }
        });
    }
    
    // 删除内容
    if (deleteContentBtn) {
        deleteContentBtn.addEventListener('click', function() {
            if (!isEditMode || !currentEditId) return;
            
            // 确认删除
            if (confirm('Are you sure you want to delete this content?')) {
                // 查找对应的密码
                const passwordToDelete = Object.keys(passwordMapping).find(
                    password => passwordMapping[password] === currentEditId
                );
                
                // 删除内容和密码映射
                if (passwordToDelete) {
                    delete contentData[currentEditId];
                    delete passwordMapping[passwordToDelete];
                    
                    // 保存数据
                    saveData();
                    
                    // 重置状态
                    isEditMode = false;
                    currentEditId = null;
                    
                    // 隐藏编辑表单，显示管理员面板
                    editContentForm.classList.add('hidden');
                    adminPanelContainer.classList.remove('hidden');
                    
                    // 重新加载内容列表
                    loadContentList();
                }
            }
        });
    }
}

// 自动更新模块
function updateModule(moduleId, newContent) {
    // 更新contentData
    if (contentData[moduleId]) {
        contentData[moduleId].text = newContent;
        saveData();
        return true;
    }
    return false;
}

// 管理员会话超时检查
function checkAdminSession() {
    if (adminSessionStartTime && (Date.now() - adminSessionStartTime > ADMIN_SESSION_TIMEOUT)) {
        // 会话超时
        adminPanelContainer.classList.add('hidden');
        loginContainer.classList.remove('hidden');
        adminSessionStartTime = null;
        alert('Admin session has timed out. Please log in again.');
    }
}

// 定期检查管理员会话
setInterval(checkAdminSession, 60000); // 每分钟检查一次

// 内容自动刷新功能
function autoRefreshContent() {
    // 检查内容是否需要更新
    const savedContentData = localStorage.getItem('contentData');
    const savedPasswordMapping = localStorage.getItem('passwordMapping');
    
    if (savedContentData && savedPasswordMapping) {
        const latestContentData = JSON.parse(savedContentData);
        const latestPasswordMapping = JSON.parse(savedPasswordMapping);
        
        // 比较内容数据
        if (JSON.stringify(contentData) !== JSON.stringify(latestContentData) || 
            JSON.stringify(passwordMapping) !== JSON.stringify(latestPasswordMapping)) {
            
            // 更新数据
            contentData = latestContentData;
            passwordMapping = latestPasswordMapping;
            
            // 如果当前在管理员面板，重新加载内容列表
            if (!adminPanelContainer.classList.contains('hidden')) {
                loadContentList();
            }
        }
    }
}

// 定期自动刷新内容
setInterval(autoRefreshContent, 10000); // 每10秒刷新一次



// 输入框焦点事件 - 清除错误信息
passwordInput.addEventListener('focus', function() {
    passwordInput.classList.remove('error');
    errorMessage.textContent = '';
});

adminPassword.addEventListener('focus', function() {
    adminPassword.classList.remove('error');
    adminErrorMessage.textContent = '';
});

// 检查密码输入是否为空
passwordForm.addEventListener('submit', function(e) {
    if (!passwordInput.value.trim()) {
        e.preventDefault();
        passwordInput.classList.add('error');
        errorMessage.textContent = 'Please enter a password';
        passwordInput.focus();
    }
});

// 检查管理员密码输入是否为空
adminLoginForm.addEventListener('submit', function(e) {
    if (!adminPassword.value.trim()) {
        e.preventDefault();
        adminPassword.classList.add('error');
        adminErrorMessage.textContent = 'Please enter admin password';
        adminPassword.focus();
    }
});

// 检查新内容表单输入是否为空
if (createContentForm) {
    createContentForm.addEventListener('submit', function(e) {
        const newContentTitle = document.getElementById('content-title');
        const newContentText = document.getElementById('content-text');
        const newContentPassword = document.getElementById('new-password');
        
        // 检查标题是否为空
        if (!newContentTitle.value.trim()) {
            e.preventDefault();
            alert('Please enter content title');
            newContentTitle.focus();
            return;
        }
        
        // 检查内容是否为空
        if (!newContentText.value.trim()) {
            e.preventDefault();
            alert('Please enter content text');
            newContentText.focus();
            return;
        }
        
        // 检查密码是否为空
        if (!newContentPassword.value.trim()) {
            e.preventDefault();
            alert('Please enter password');
            newContentPassword.focus();
            return;
        }
    });
}

// 检查编辑内容表单输入是否为空
if (editContentForm) {
    editContentForm.addEventListener('submit', function(e) {
        const editContentTitle = document.getElementById('edit-content-title');
        const editContentText = document.getElementById('edit-content-text');
        
        // 检查标题是否为空
        if (!editContentTitle.value.trim()) {
            e.preventDefault();
            alert('Please enter content title');
            editContentTitle.focus();
            return;
        }
        
        // 检查内容是否为空
        if (!editContentText.value.trim()) {
            e.preventDefault();
            alert('Please enter content text');
            editContentText.focus();
            return;
        }
    });
}

// 从HTML中提取内容
function extractContentFromHTML(htmlString) {
    // 创建一个临时DOM元素
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = htmlString;
    
    // 提取内容
    const content = {
        id: tempDiv.getAttribute('data-content-id'),
        title: tempDiv.querySelector('.content-title')?.textContent.trim() || '',
        text: tempDiv.querySelector('.content-text')?.textContent.trim() || ''
    };
    
    return content;
}

// 更新内容模块
function updateContentModules() {
    // 遍历内容数据
    Object.values(contentData).forEach(content => {
        // 找到对应的内容模块
        const contentModule = document.getElementById(`content-${content.id}`);
        if (contentModule) {
            // 更新标题和内容
            const contentTitle = contentModule.querySelector('.content-title');
            const contentText = contentModule.querySelector('.content-text');
            
            if (contentTitle) {
                contentTitle.textContent = content.title;
            }
            
            if (contentText) {
                contentText.textContent = content.text;
            }
        }
    });
}

// 页面加载完成后更新内容模块
updateContentModules();
