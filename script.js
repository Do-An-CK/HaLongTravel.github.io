// script.js - JavaScript chung cho toàn bộ website

// Hàm load các component như navbar, footer 
function loadComponent(elementId, filePath) {
    fetch(filePath)
        .then(response => response.text())
        .then(data => {
            document.getElementById(elementId).innerHTML = data;
        })
        .catch(error => console.error(`Lỗi khi load ${filePath}:`, error));
}

// Bật/tắt menu điều hướng 
function initNavToggle() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.querySelector('.nav-menu');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function () {
            navMenu.classList.toggle('active');
            this.querySelector('i').classList.toggle('fa-bars');
            this.querySelector('i').classList.toggle('fa-times');
        });
    }
}

document.addEventListener('DOMContentLoaded', initNavToggle);

// Xử lý scroll cho header
window.addEventListener('scroll', function () {
    const header = document.querySelector('header');
    if (window.scrollY > 100) {
        header.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
        header.style.padding = '0.5rem 0';
    } else {
        header.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
        header.style.padding = '1rem 0';
    }
});

// Đóng menu khi click ra ngoài 
document.addEventListener('click', function (e) {
    const navMenu = document.querySelector('.nav-menu');
    const navToggle = document.getElementById('navToggle');

    if (navMenu && navMenu.classList.contains('active') &&
        !e.target.closest('.nav-menu') &&
        !e.target.closest('#navToggle')) {
        navMenu.classList.remove('active');
        if (navToggle) {
            navToggle.querySelector('i').classList.remove('fa-times');
            navToggle.querySelector('i').classList.add('fa-bars');
        }
    }
});

// Smooth scroll cho các liên kết nội bộ (không phải link trang)
document.addEventListener('DOMContentLoaded', function () {
    const links = document.querySelectorAll('a[href^="#"]');

    links.forEach(link => {
        link.addEventListener('click', function (e) {
            const href = this.getAttribute('href');

            if (href !== '#' && href.startsWith('#') && document.querySelector(href)) {
                e.preventDefault();

                const target = document.querySelector(href);
                const headerHeight = document.querySelector('header').offsetHeight;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
});

// Trang đăng nhập / đăng ký: jQuery + localStorage
document.addEventListener('DOMContentLoaded', function () {
    if (!window.jQuery) return;

    $(function () {
        if (!$('#accountTabs').length) return;

        const get = (k, d) => JSON.parse(localStorage.getItem(k) || JSON.stringify(d));
        const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
        const me = () => get('currentUser', null);
        const msg = (type, text) => $('#msg').attr('class', 'alert alert-' + type).text(text).show();
        const showHello = () => $('#hello').toggle(!!me()).find('b').text(me() ? me().name : '');
        showHello();

        // Đăng ký
        $('#formRegister').on('submit', function (e) {
            e.preventDefault();
            const email = $('#rEmail').val().trim().toLowerCase();
            const phone = $('#rPhone').val().trim();
            const users = get('users', []);
            if ($('#rPass').val() !== $('#rPass2').val()) return msg('danger', 'Mật khẩu nhập lại không khớp.');
            if (users.some(u => u.email === email)) return msg('danger', 'Email này đã được đăng ký.');
            users.push({ name: $('#rName').val().trim(), email: email, phone: phone, pass: $('#rPass').val() });
            set('users', users);
            this.reset();
            msg('success', 'Đăng ký thành công. Hãy đăng nhập.');
            bootstrap.Tab.getOrCreateInstance('#tab-login').show();
        });

        // Đăng nhập
        $('#formLogin').on('submit', function (e) {
            e.preventDefault();
            const email = $('#lEmail').val().trim().toLowerCase();
            const user = get('users', []).find(u => u.email === email && u.pass === $('#lPass').val());
            if (!user) return msg('danger', 'Email hoặc mật khẩu không đúng.');
            set('currentUser', { name: user.name, email: user.email, phone: user.phone || '' });
            showHello();
            this.reset();
            msg('success', 'Đăng nhập thành công.');
            setTimeout(function () { location.href = 'about.html'; }, 800);
        });

        // Đổi mật khẩu
        $('#formChange').on('submit', function (e) {
            e.preventDefault();
            if (!me()) return msg('warning', 'Bạn cần đăng nhập trước.');
            const users = get('users', []);
            const user = users.find(u => u.email === me().email);
            if (user.pass !== $('#oldPass').val()) return msg('danger', 'Mật khẩu cũ không đúng.');
            if ($('#newPass').val() !== $('#newPass2').val()) return msg('danger', 'Mật khẩu mới nhập lại không khớp.');
            user.pass = $('#newPass').val();
            set('users', users);
            this.reset();
            msg('success', 'Đã đổi mật khẩu.');
        });

        // Đăng xuất
        $('#btnLogout').on('click', function () {
            localStorage.removeItem('currentUser');
            $('#navLogout').remove();  
            showHello();
            msg('info', 'Đã đăng xuất.');
        });
    });
});

// Hiện nút Đăng xuất ở mọi trang khi đã đăng nhập
document.addEventListener('DOMContentLoaded', function () {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    const navMenu = document.querySelector('.nav-menu');
    if (!user || !navMenu) return;

    const link = document.createElement('a');
    link.href = 'index.html';
    link.id = 'navLogout';
    link.innerHTML = '<i class="fas fa-sign-out-alt"></i>';
    link.append('Đăng xuất');
    link.addEventListener('click', function (e) {
        e.preventDefault();
        localStorage.removeItem('currentUser');
        location.href = 'index.html';
    });
    navMenu.appendChild(link);
});

// Form liên hệ (lien-he.html): tự điền thông tin tài khoản, lưu liên hệ và góp ý vào localStorage 
document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('contactForm');
    if (!form) return;

    // Đã đăng nhập thì điền sẵn họ tên, email, số điện thoại (có thể đổi thông tin)
    const current = JSON.parse(localStorage.getItem('currentUser') || 'null');
    const fillAccount = function () {
        if (!current) return;
        form.querySelector('#name').value = current.name || '';
        form.querySelector('#email').value = current.email || '';
        form.querySelector('#phone').value = current.phone || '';
    };
    fillAccount();

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        const val = id => form.querySelector('#' + id).value.trim();
        const time = new Date().toISOString();

        // Thông tin liên hệ: khóa "contacts"
        const contacts = JSON.parse(localStorage.getItem('contacts') || '[]');
        contacts.push({ name: val('name'), email: val('email'), phone: val('phone'), subject: val('subject'), message: val('message'), time: time });
        localStorage.setItem('contacts', JSON.stringify(contacts));

        // Góp ý (nếu có nội dung): khóa "feedbacks"
        if (val('feedback')) {
            const feedbacks = JSON.parse(localStorage.getItem('feedbacks') || '[]');
            feedbacks.push({ user: current ? current.email : 'Khách', name: val('name'), text: val('feedback'), time: time });
            localStorage.setItem('feedbacks', JSON.stringify(feedbacks));
        }

        alert(val('feedback')
            ? 'Cảm ơn bạn đã góp ý! Chúng tôi sẽ phản hồi trong thời gian sớm nhất.'
            : 'Cảm ơn bạn! Chúng tôi sẽ phản hồi trong thời gian sớm nhất.');
        form.reset();
        fillAccount(); // điền lại thông tin tài khoản ngay sau khi reset form
    });
});

// ===== Hiệu ứng động bằng jQuery =====
document.addEventListener('DOMContentLoaded', function () {
    if (!window.jQuery) return;

    $(function () {
        // Các khối hiện dần khi cuộn tới, lệch nhau 0.1 giây trong cùng một hàng
        const $items = $('.feature-item, .experience-card, .attraction-card, .dish-card, .seafood-item, .culture-card, .custom-item, .location-item, .modern-item, .contact-item');
        $items.addClass('reveal').each(function () {
            const index = $(this).parent().children('.reveal').index(this) % 3;
            $(this).css('animation-delay', index * 0.1 + 's');
        });

        const revealOnScroll = function () {
            const bottom = $(window).scrollTop() + $(window).height() - 60;
            $('.reveal:not(.show)').each(function () {
                if ($(this).offset().top < bottom) $(this).addClass('show');
            });
        };
        $(window).on('scroll resize', revealOnScroll);
        revealOnScroll();
    });
});
