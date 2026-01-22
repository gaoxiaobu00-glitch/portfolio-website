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

// ===== 渲染作品展示 =====
async function renderWorks() {
    const works = await getWorks();
    const grid = document.getElementById('worksGrid');
    
    if (!grid) return;
    
    if (works.length === 0) {
        grid.innerHTML = `
            <article class="work-card animate-in">
                <div class="work-video">
                    <div class="video-placeholder">
                        <div class="play-button">
                            <svg viewBox="0 0 24 24" fill="currentColor">
                                <path d="M8 5v14l11-7z"/>
                            </svg>
                        </div>
                        <span class="video-label">暂无作品</span>
                    </div>
                </div>
                <div class="work-info">
                    <h3 class="work-title">添加你的第一个作品</h3>
                    <p class="work-category">点击右下角 + 按钮开始</p>
                </div>
            </article>
        `;
        return;
    }
    
    grid.innerHTML = works.map((work, index) => `
        <article class="work-card" style="transition-delay: ${index * 0.1}s">
            <div class="work-video">
                ${work.video_embed_type === 'iframe' 
                    ? `<iframe 
                        src="${work.video_src}" 
                        frameborder="0" 
                        allowfullscreen
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        style="width: 100%; height: 100%;">
                       </iframe>`
                    : `<video 
                        src="${work.video_src}" 
                        controls 
                        preload="metadata"
                        style="width: 100%; height: 100%; object-fit: cover;">
                       </video>`
                }
            </div>
            <div class="work-info">
                <h3 class="work-title">${work.title}</h3>
                <p class="work-category">${work.category}</p>
            </div>
        </article>
    `).join('');
    
    // 触发动画
    setTimeout(() => {
        document.querySelectorAll('.work-card').forEach(card => {
            card.classList.add('animate-in');
        });
    }, 100);
}

// 页面加载时渲染作品
document.addEventListener('DOMContentLoaded', renderWorks);

// ===== 导航栏交互 =====
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');
const navLinks = document.querySelectorAll('.nav-link');

if (navToggle) {
    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        navToggle.classList.toggle('active');
    });
}

navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu?.classList.remove('active');
        navToggle?.classList.remove('active');
    });
});

// ===== 滚动时导航栏样式变化 =====
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    if (navbar) {
        if (window.scrollY > 50) {
            navbar.style.borderBottom = '1px solid rgba(255, 255, 255, 0.1)';
        } else {
            navbar.style.borderBottom = '1px solid transparent';
        }
    }
});

// ===== 平滑滚动 =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const navHeight = document.querySelector('.navbar')?.offsetHeight || 0;
            const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight;
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// ===== 滚动动画（Intersection Observer）=====
const observerOptions = {
    root: null,
    rootMargin: '0px 0px -100px 0px',
    threshold: 0.1
};

const animateOnScroll = (entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate-in');
            observer.unobserve(entry.target);
        }
    });
};

const scrollObserver = new IntersectionObserver(animateOnScroll, observerOptions);

// 观察需要动画的元素
document.querySelectorAll('.work-card, .timeline-item, .skill-item, .contact-item, .badge').forEach(el => {
    scrollObserver.observe(el);
});

// ===== 鼠标跟随光效（作品卡片）=====
document.querySelectorAll('.work-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
    });
});

// ===== 声波动画控制 =====
const soundWave = document.querySelector('.sound-wave');
const heroSection = document.querySelector('.hero');

if (heroSection && soundWave) {
    const heroObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const spans = soundWave.querySelectorAll('span');
            spans.forEach(span => {
                span.style.animationPlayState = entry.isIntersecting ? 'running' : 'paused';
            });
        });
    }, { threshold: 0 });

    heroObserver.observe(heroSection);
}

// ===== 页面加载完成 =====
document.addEventListener('DOMContentLoaded', () => {
    document.body.classList.add('loaded');
    
    // 初始化时间线动画
    document.querySelectorAll('.timeline-item').forEach((item, index) => {
        item.style.transitionDelay = `${index * 0.15}s`;
    });
});

// ===== 视差滚动效果 =====
window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const hero = document.querySelector('.hero-content');
    
    if (hero && scrollY < window.innerHeight) {
        const opacity = 1 - (scrollY / (window.innerHeight * 0.8));
        const translateY = scrollY * 0.3;
        hero.style.opacity = Math.max(0, opacity);
        hero.style.transform = `translateY(${translateY}px)`;
    }
});
