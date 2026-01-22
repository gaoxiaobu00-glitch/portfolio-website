// ===== Supabase 配置 =====
const SUPABASE_URL = 'https://eqyrdighjxonxhowpjgh.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVxeXJkaWdoanhvbnhob3dwamdoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkwMzE5NzgsImV4cCI6MjA4NDYwNzk3OH0.ZhfJJzKFuAFcXS3QRJojwfoAYbyaUmLflu_MgsYDeQk';

// 初始化 Supabase 客户端
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ===== 从 Supabase 获取作品 =====
async function getWorks() {
    try {
        const { data, error } = await supabase
            .from('works')
            .select('*')
            .order('created_at', { ascending: false });
        
        if (error) throw error;
        return data || [];
    } catch (error) {
        console.error('获取作品失败:', error);
        return [];
    }
}

// ===== 解析视频链接 =====
function parseVideoUrl(url, type) {
    if (type === 'bilibili') {
        const bvMatch = url.match(/BV[a-zA-Z0-9]+/);
        if (bvMatch) {
            return {
                type: 'iframe',
                src: `//player.bilibili.com/player.html?bvid=${bvMatch[0]}&high_quality=1&autoplay=0`
            };
        }
    } else if (type === 'youtube') {
        const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/);
        if (ytMatch) {
            return {
                type: 'iframe',
                src: `https://www.youtube.com/embed/${ytMatch[1]}`
            };
        }
    } else if (type === 'file') {
        return {
            type: 'video',
            src: url
        };
    }
    return null;
}

// ===== 渲染作品列表 =====
async function renderWorksList() {
    const works = await getWorks();
    const container = document.getElementById('worksList');
    const countEl = document.getElementById('worksCount');
    
    countEl.textContent = `${works.length} 个作品`;
    
    if (works.length === 0) {
        container.innerHTML = `
            <div class="works-list-empty">
                <p>还没有添加任何作品，使用上方表单添加你的第一个作品吧！</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = works.map(work => `
        <div class="work-list-item" data-id="${work.id}">
            <div class="work-list-thumb">
                ${work.video_embed_type === 'video' 
                    ? `<video src="${work.video_src}" muted></video>`
                    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <polygon points="5 3 19 12 5 21 5 3"/>
                       </svg>`
                }
            </div>
            <div class="work-list-info">
                <h3>${work.title}</h3>
                <p>${work.category} · ${work.video_type === 'bilibili' ? 'Bilibili' : work.video_type === 'youtube' ? 'YouTube' : '本地视频'}</p>
            </div>
            <div class="work-list-actions">
                <button class="btn btn-danger" onclick="deleteWork(${work.id})">删除</button>
            </div>
        </div>
    `).join('');
}

// ===== 添加作品 =====
async function addWork(title, category, videoType, videoUrl) {
    const videoInfo = parseVideoUrl(videoUrl, videoType);
    
    if (!videoInfo) {
        alert('无法解析视频链接，请检查链接格式是否正确');
        return false;
    }
    
    try {
        const { data, error } = await supabase
            .from('works')
            .insert([{
                title: title,
                category: category,
                video_type: videoType,
                video_url: videoUrl,
                video_src: videoInfo.src,
                video_embed_type: videoInfo.type
            }]);
        
        if (error) throw error;
        
        await renderWorksList();
        return true;
    } catch (error) {
        console.error('添加作品失败:', error);
        alert('添加作品失败，请重试');
        return false;
    }
}

// ===== 删除作品 =====
async function deleteWork(id) {
    if (!confirm('确定要删除这个作品吗？')) return;
    
    try {
        const { error } = await supabase
            .from('works')
            .delete()
            .eq('id', id);
        
        if (error) throw error;
        
        await renderWorksList();
    } catch (error) {
        console.error('删除作品失败:', error);
        alert('删除作品失败，请重试');
    }
}

// ===== 表单提交处理 =====
document.getElementById('addWorkForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = '添加中...';
    
    const title = document.getElementById('workTitle').value.trim();
    const category = document.getElementById('workCategory').value.trim();
    const videoType = document.getElementById('videoType').value;
    const videoUrl = document.getElementById('videoUrl').value.trim();
    
    const success = await addWork(title, category, videoType, videoUrl);
    
    if (success) {
        document.getElementById('workTitle').value = '';
        document.getElementById('videoUrl').value = '';
        alert('作品添加成功！');
    }
    
    submitBtn.disabled = false;
    submitBtn.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 5v14M5 12h14"/>
        </svg>
        添加作品
    `;
});

// ===== 页面加载时渲染列表 =====
document.addEventListener('DOMContentLoaded', renderWorksList);
