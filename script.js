document.addEventListener("DOMContentLoaded", () => {
  accountDivRender();
  numberOfProductOnCartRender();
});


// Đơn vị tiền Việt
function formatVND(n) {
  return n.toLocaleString("vi-VN") + "₫";
}

// Kiểm tra email hợp lệ
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Trả về trạng thái đăng nhập
function isLogin() {
  const loginState = JSON.parse(sessionStorage.getItem("loginState"));
  if (!loginState)
    return false;
  return loginState.state == true;
}
// Thay đổi trạng thái đăng nhập
function changeLoginState(state) {
  const loginState = JSON.parse(sessionStorage.getItem("loginState"));
  loginState.state = state;
  sessionStorage.setItem("loginState", JSON.stringify(loginState));
}

// Trả về username hiện đang đăng nhập
function getCurrentUsername() {
  const loginState = JSON.parse(sessionStorage.getItem("loginState"));

  return loginState.user;
}

// Trả về số lượng loại sản phẩm người dùng hiện tại đã mua
function getNumberOfProductOnCart() {
  const loginState = JSON.parse(sessionStorage.getItem("loginState"));
  if (!loginState) return 0;

  const cart = JSON.parse(localStorage.getItem(loginState.user)) || [];
  return cart.length;
}

// Thay đổi label số lượng sp bên cạnh nút giỏ hàng
function numberOfProductOnCartRender() {
  if (!isLogin()) return;

  const cartBadge = document.getElementById("cartBadge");
  if (!cartBadge) return;

  cartBadge.innerText = getNumberOfProductOnCart() || 0;
}

// Render nút đăng xuất khi đã đăng nhập
function accountDivRender() {
  const accountDiv = document.getElementById("account");

  if (isLogin() && accountDiv) {
    // Nút hồ sơ
    const hosoBtn = document.createElement("Button");

    hosoBtn.className = "btn btn-outline-dark m-1";
    hosoBtn.innerHTML = `
        <i class="fa-solid fa-user fs-5"></i>
      `;

    hosoBtn.addEventListener("click", () => {
      window.location.href = "hoso.html";
    })

    // Nút Đăng xuất
    const logoutBtn = document.createElement("button");

    logoutBtn.className = "btn btn-dark m-1";
    logoutBtn.type = "button";
    logoutBtn.innerText = "Đăng xuất"
    // Logout function
    logoutBtn.addEventListener("click", function () {
      // Đổi trạng thái đăng nhập thành false
      if (confirm("Bạn có muốn đăng xuất.")) {
        changeLoginState(false);
        window.location.href = "dangnhap.html";
      } else {
        return;
      }
    });

    accountDiv.innerHTML = "";
    accountDiv.appendChild(logoutBtn);
    accountDiv.appendChild(hosoBtn);
  }
}

// Lệnh thực thi khi ở trang đăng ký
if (window.location.pathname.includes("dangky.html")) {
  const hotenInput = document.getElementById("hoten");
  const emailInput = document.getElementById("email");
  const ngaySinhInput = document.getElementById("ngaysinh");
  const usernameInput = document.getElementById("username");
  const pw1Input = document.getElementById("matkhau");
  const pw2Input = document.getElementById("re-matkhau");
  const dangkyBtn = document.getElementById('dangky-btn');

  function registerHandler(event) {
    event.preventDefault();

    const hoten = hotenInput.value;
    const email = emailInput.value.trim();
    const ngaySinh = ngaySinhInput.value;
    const username = usernameInput.value;
    const pw1 = pw1Input.value;
    const pw2 = pw2Input.value;

    const today = new Date();
    const currentDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    console.log(currentDate);

    if (!email || !hoten || !ngaySinh || !username || !pw1 || !pw2) {
      alert("Vui lòng điền đầy đủ thông tin!");
      return;
    }

    if (!isValidEmail(email)) {
      alert("Email không hợp lệ!");
      emailInput.focus();
      return;
    }

    if (username.length < 8) {
      alert("Username có khả năng trùng!")
      usernameInput.focus();
      return;
    }

    if (ngaySinh > currentDate) {
      alert("Ngày sinh không hợp lệ!");
      ngaySinhInput.focus();
      return;
    }

    if (pw1.length < 8) {
      alert("Mật khẩu phải có ít nhất 8 ký tự!");
      pw1Input.focus();
      return;
    }

    if (pw1 !== pw2) {
      alert("Mật khẩu nhập không khớp!");
      pw2Input.focus();
      return;
    }

    // Lấy danh sách users từ LocalStorage (Nếu chưa có thì tạo mảng rỗng [])
    let users = JSON.parse(localStorage.getItem("users")) || [];

    // Kiểm tra xem email đã tồn tại trong danh sách chưa
    const isExisted = users.some((user) =>
    (user.username === username && user.email === email));

    if (isExisted) {
      alert("Tài khoản này đã được đăng ký!");
      return;
    }

    // Tạo user mới
    const newUser = {
      hoten: hoten,
      email: email,
      ngaysinh: ngaySinh,
      username: username,
      password: md5(pw1),
    };

    // Thêm user mới vào danh sách
    users.push(newUser);

    // Lưu danh sách mới ngược lại vào LocalStorage
    localStorage.setItem("users", JSON.stringify(users));

    alert("Đăng ký thành công!");

    window.location.href = "dangnhap.html";
  }

  dangkyBtn.addEventListener("click", registerHandler);
  dangkyBtn.addEventListener("submit", registerHandler);
}

// Lệnh thực thi khi ở trang đăng nhập
if (window.location.pathname.includes("dangnhap.html")) {
  const matkhauInput = document.getElementById("matkhau");
  const emailOrUsernameInput = document.getElementById("username-email");
  const dangnhapBtn = document.getElementById('dangnhap-btn');


  function signInHandler(event) {
    event.preventDefault();

    const emailOrUsername = emailOrUsernameInput.value.trim();
    const matkhau = matkhauInput.value;

    if (!emailOrUsername || !matkhau) {
      alert("Vui lòng nhập đầy đủ Email và Mật khẩu!");
      return;
    }

    // Lấy danh sách tài khoản từ LocalStorage ra để kiểm tra
    let users = JSON.parse(localStorage.getItem("users")) || [];

    // Tìm xem có tài khoản nào trùng cả email lẫn mật khẩu không
    const validUser = users.find(
      (user) =>
        (user.email === emailOrUsername || user.username === emailOrUsername)
        && user.password === md5(matkhau),
    );

    if (validUser) {
      // tạo trạng thái đăng nhập gồm người dùng hiện tại và trang thái đăng nhập
      const loginState = {
        user: validUser.username,
        state: true
      };

      sessionStorage.setItem("loginState", JSON.stringify(loginState));

      window.location.href = "trangchu.html"; //chuyen sang trang chu
    } else {
      alert("Email/Username hoặc Mật khẩu không chính xác!");
    }
  }

  dangnhapBtn.addEventListener("click", signInHandler);
  dangnhapBtn.addEventListener("submit", signInHandler);
}

// Đoạn lệnh thực thi khi ở trang quenmatkhau 
if (window.location.pathname.includes("quenmatkhau.html")) {
  const emailIp = document.getElementById("email");
  const usernameIp = document.getElementById("username");
  const passwordIp = document.getElementById("password");
  const confirmPasswordIp = document.getElementById("confirm-pass");

  function changePassword(e) {
    e.preventDefault();
    const email = emailIp.value.trim();
    const username = usernameIp.value;
    const password = passwordIp.value;
    const confirmPassword = confirmPasswordIp.value;

    if (!isValidEmail(email)) {
      alert("Email không hợp lệ !");
      emailBtn.focus();
      return;
    }

    if (password.length < 8) {
      alert("Mật khẩu không đủ mạnh !");
      passwordIp.focus();
      return;
    }

    if (password != confirmPassword) {
      alert("Mật khẩu nhập lại không trùng !");
      confirmPasswordIp.focus();
      return;
    }

    var users = JSON.parse(localStorage.getItem("users"));

    const foundUser = users.find(user => (user.email === email && user.username === username));

    if (!foundUser) {
      alert("Không tìm thấy tài khoản có email và username như vậy !");
      return;
    }

    const hashedPassword = md5(password);

    if (hashedPassword == foundUser.password) {
      alert("Mật khẩu đã được đặt trước đó !");
      passwordIp.focus();
      return;
    }

    foundUser.password = hashedPassword;

    localStorage.setItem("users", JSON.stringify(users));

    alert("Đổi mật khẩu thành công !");

    window.location.href = "dangnhap.html";
  }

  const btnDoimk = document.getElementById("doimatkhau-btn");

  btnDoimk.addEventListener("click", changePassword);
  btnDoimk.addEventListener("submit", changePassword);
}


// Lệnh thực thi khi ở trang liên hệ
if (window.location.pathname.includes("lienhe.html")) {
  const contactForm = document.getElementById('contactForm');
  const successMsg = document.getElementById('successMsg');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (contactForm.checkValidity()) {
        successMsg.classList.remove('d-none');
        contactForm.reset();
      } else {
        contactForm.reportValidity();
      }
    });
  }
}


const CAT_LABEL = { rau: "Rau củ muối", mam: "Mắm & tương", nem: "Nem & tôm chua", douong: "Đồ uống lên men" };

const PRODUCTS = [
  {
    id: "P001", cat: "rau", price: 45000, name: "Dưa món ngày Tết",
    desc: "Cà rốt, đu đủ, củ kiệu muối giòn, chua ngọt hài hoà, lên men khoảng 7 ngày.",
    intro: "Dưa món là món ăn kèm quen thuộc trong mâm cỗ ngày Tết, gồm cà rốt, đu đủ và củ kiệu thái vừa ăn, ngâm muối theo tỉ lệ chua ngọt cân bằng. Lên men tự nhiên trong khoảng 7 ngày cho độ giòn đặc trưng, ăn kèm bánh chưng, thịt kho rất hợp vị.",
    image: "images/sanpham/dua_muoi_ngay_tet.jpg"
  },

  {
    id: "P002", cat: "rau", price: 30000, name: "Cà pháo muối giòn",
    desc: "Cà pháo muối xổi, giòn tan, ăn kèm mắm tôm hoặc cơm trắng, lên men khoảng 6 ngày.",
    intro: "Cà pháo được chọn từ những trái nhỏ, chắc, muối xổi theo cách truyền thống để giữ độ giòn tan đặc trưng. Sau khoảng 6 ngày lên men, cà đạt vị chua nhẹ, ăn kèm mắm tôm hoặc cơm trắng đều ngon.",
    image: "images/sanpham/ca_phao.jpg"
  },

  {
    id: "P003", cat: "rau", price: 55000, name: "Kim chi cải thảo",
    desc: "Cải thảo lên men kiểu Hàn, vị cay nhẹ, thơm nồng, lên men khoảng 10 ngày.",
    intro: "Kim chi cải thảo được ướp cùng ớt bột, tỏi, gừng và các loại gia vị theo công thức Hàn Quốc, lên men tự nhiên khoảng 10 ngày để dậy vị chua cay đặc trưng. Thích hợp ăn kèm cơm, mì hoặc chế biến các món xào, canh kim chi.",
    image: "images/sanpham/kim_chi_cai_thao.jpg"
  },

  {
    id: "P004", cat: "mam", price: 38000, name: "Mắm tôm Thanh Hóa",
    desc: "Mắm tôm xay nhuyễn, thơm đặc trưng, chuẩn vị xứ Thanh, ủ khoảng 45 ngày.",
    intro: "Mắm tôm được làm từ tôm/moi tươi, ủ theo phương pháp truyền thống xứ Thanh trong khoảng 45 ngày để đạt độ sánh mịn và hương thơm đặc trưng. Dùng chấm thịt luộc, đậu phụ chiên hoặc pha nước chấm bún đậu đều dậy vị.",
    image: "images/sanpham/mam_tom_thanh_hoa.jpg"
  },

  {
    id: "P005", cat: "mam", price: 35000, name: "Tương Bần Hưng Yên",
    desc: "Tương nếp lên men lâu ngày, sánh vàng, vị ngọt hậu, ủ khoảng 60 ngày.",
    intro: "Tương Bần được làm từ nếp cái hoa vàng và đậu tương lên men tự nhiên trong khoảng 60 ngày, cho ra thành phẩm sánh vàng, vị ngọt hậu đặc trưng. Thích hợp chấm rau luộc, thịt luộc hoặc kho cá.",
    image: "images/sanpham/tuong_ban_hung_yen.jpg"
  },

  {
    id: "P006", cat: "nem", price: 60000, name: "Nem chua Thanh Hóa (chục)",
    desc: "Nem chua lá chuối, chua nhẹ, cay thơm tiêu ớt, lên men khoảng 3 ngày.",
    intro: "Nem chua Thanh Hóa được làm từ thịt heo tươi giã nhuyễn, trộn cùng bì heo, tỏi, tiêu, ớt rồi gói lá chuối theo cách truyền thống. Lên men tự nhiên khoảng 3 ngày cho vị chua nhẹ, cay thơm đặc trưng, ăn ngay không cần chế biến.",
    image: "images/sanpham/nem_chua_thanh_hoa.jpg"
  },

  {
    id: "P007", cat: "nem", price: 65000, name: "Tôm chua Huế",
    desc: "Tôm chua đặc sản Huế, ăn kèm thịt luộc và rau sống, lên men khoảng 7 ngày.",
    intro: "Tôm chua Huế được làm từ tôm tươi ủ cùng riềng, tỏi, ớt và các gia vị đặc trưng xứ Huế, lên men khoảng 7 ngày cho vị chua cay hài hoà. Món ăn kèm quen thuộc với thịt luộc, rau sống và bún.",
    image: "images/sanpham/nem_chua_hue.jpg"
  },

  {
    id: "P008", cat: "douong", price: 50000, name: "Rượu nếp cẩm",
    desc: "Nếp cẩm lên men tự nhiên, thơm nồng, bổ dưỡng, ủ khoảng 3 ngày.",
    intro: "Rượu nếp cẩm được ủ từ gạo nếp cẩm nguyên chất cùng men rượu truyền thống, lên men tự nhiên trong khoảng 3 ngày. Thành phẩm có màu tím đặc trưng, vị ngọt nhẹ, thơm nồng, tốt cho tiêu hoá khi dùng điều độ.",
    image: "images/sanpham/ruou_nep_cam.jpg"
  },

  {
    id: "P009", cat: "douong", price: 20000, name: "Sữa chua nếp cẩm",
    desc: "Sữa chua béo mịn hoà cùng nếp cẩm dẻo thơm, lên men khoảng 1 ngày.",
    intro: "Sữa chua nếp cẩm kết hợp giữa sữa chua lên men béo mịn và nếp cẩm dẻo thơm, ủ trong khoảng 1 ngày để đạt độ chua thanh vừa phải. Món tráng miệng mát lành, giàu dinh dưỡng, dùng lạnh ngon hơn.",
    image: "images/sanpham/sua_chua_nep_cam.jpg"
  },

  {
    id: "P010", cat: "mam", price: 32000, name: "Nước tương truyền thống",
    desc: "Nước tương thượng hạng ủ men tự nhiên, đậm đà chuẩn vị truyền thống, ủ khoảng 60 ngày.",
    intro: "Nước tương truyền thống được ủ men tự nhiên từ đậu nành rang trong khoảng 60 ngày, cho ra hương vị đậm đà, thơm đặc trưng của nước tương lên men lâu ngày. Phù hợp làm nước chấm hoặc nêm nếm các món kho, xào.",
    image: "images/sanpham/nuoc_tuong_truyen_thong.png"
  },

  {
    id: "P011", cat: "mam", price: 65000, name: "Nước tương lên men tự nhiên (đậu phộng)",
    desc: "Nước tương đậu phộng ủ men tự nhiên trong 2 năm, vị ngọt hậu, thơm bùi, chai 500ml.",
    intro: "Nước tương đậu phộng được ủ men tự nhiên trong thời gian dài tới 2 năm, mang lại vị ngọt hậu và hương thơm bùi đặc trưng của đậu phộng lên men. Đóng chai 500ml, thích hợp làm nước chấm hoặc nêm các món chay.",
    image: "images/sanpham/tuong_len_men_dau_phong.png"
  },

  {
    id: "P012", cat: "rau", price: 35000, name: "Rau củ muối chua ngọt",
    desc: "Cà rốt, dưa leo, ớt, tỏi, hành muối chua ngọt giòn tan, ăn kèm các món chiên, nướng.",
    intro: "Set rau củ muối chua ngọt gồm cà rốt, dưa leo, ớt, tỏi và hành muối theo tỉ lệ chua ngọt hài hoà, giữ được độ giòn tan tự nhiên. Rất hợp ăn kèm các món chiên, nướng nhiều dầu mỡ để đỡ ngán.",
    image: "images/sanpham/rau_cu_muoi_chua_ngot.jpg"
  },

  {
    id: "P013", cat: "rau", price: 27000, name: "Rau muối chua truyền thống",
    desc: "Rau lá muối chua theo cách truyền thống, vị chua dịu, giòn sần sật, đưa cơm.",
    intro: "Rau muối chua truyền thống được làm từ các loại rau lá theo công thức dân gian, lên men tự nhiên cho vị chua dịu, giòn sần sật. Món ăn kèm dân dã, rất đưa cơm trong bữa ăn hàng ngày.",
    image: "images/sanpham/rau_muoi_chua.jpeg"
  }
];

// Lệnh thực thi khi ở trang sản phẩm
if (window.location.pathname.endsWith("/sanpham.html")) {

  const PAGE_SIZE = 8;
  let state = { cat: "all", sort: "default", page: 1 };


  function getFiltered() {
    let list = state.cat === "all" ? [...PRODUCTS] : PRODUCTS.filter(p => p.cat === state.cat);
    if (state.sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (state.sort === "price-desc") list.sort((a, b) => b.price - a.price);
    if (state.sort === "name-asc") list.sort((a, b) => a.name.localeCompare(b.name, "vi"));
    return list;
  }

  /*Render lưới sản phẩm*/
  function renderGrid() {
    const grid = document.getElementById("productGrid");
    const empty = document.getElementById("emptyState");
    const list = getFiltered();
    const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));

    if (state.page > totalPages)
      state.page = totalPages;

    const start = (state.page - 1) * PAGE_SIZE;
    const pageItems = list.slice(start, start + PAGE_SIZE);

    if (pageItems.length === 0) {
      grid.innerHTML = "";
      empty.classList.remove("d-none");
    } else {
      empty.classList.add("d-none");
      grid.innerHTML = pageItems.map(p => `
      <div class="col">
        <div class="card h-100 shadow-sm border-0 product-card">
          <a href="chitietsanpham.html?id=${p.id}" class="text-decoration-none text-dark card-link-area">
            <img
                src="${p.image}"
                alt="${p.name}"
                class="card-img-top product-image"
                loading="lazy">
          </a>
          <div class="card-body d-flex flex-column">
            <span class="badge rounded-pill text-bg-dark align-self-start mb-2">${CAT_LABEL[p.cat]}</span>
            <h5 class="card-title fw-bold product-name">${p.name}</h5>
            <p class="card-text text-secondary small flex-grow-1 product-desc">${p.desc}</p>

            <div class="d-flex justify-content-between align-items-center mt-3">
                <span class="fs-5 fw-bold text-dark">${formatVND(p.price)}</span>
            </div>
          </div>
        </div>
      </div>
        `).join("");
    }
    renderPagination(totalPages);
  }

  function renderPagination(totalPages) {
    const pag = document.getElementById("pagination");
    if (totalPages <= 1) { pag.innerHTML = ""; return; }
    let html = "";
    for (let i = 1; i <= totalPages; i++) {
      html += `<li class="page-item ${i === state.page ? "active" : ""}">
      <button type="button" class="page-link" data-page="${i}">${i}</button></li>`;
    }
    pag.innerHTML = html;
  }

  /*Sự kiện*/
  // Khi click vào các thẻ loại sản phẩm
  document.getElementById("catPills").addEventListener("click", e => {
    const btn = e.target.closest(".cat-pill");

    if (!btn)
      return;

    document.querySelectorAll(".cat-pill").forEach(button => {
      button.classList.remove("active");
      button.classList.remove("btn-dark");
      button.classList.add("btn-outline-dark");
    });

    btn.classList.add("active");
    btn.classList.remove("btn-outline-dark");
    btn.classList.add("btn-dark");
    // Đổi đường dẫn mặc đinh Sản phẩm / Tất cả sang các loại khác
    console.log(btn);
    console.log(btn.value);
    document.getElementById("catName").innerText = btn.innerText;

    state.cat = btn.dataset.cat;
    state.page = 1;

    renderGrid();
  });

  document.getElementById("sortSelect").addEventListener("change", e => {
    state.sort = e.target.value;
    renderGrid();
  });

  document.getElementById("pagination").addEventListener("click", e => {
    const btn = e.target.closest(".page-link");

    if (!btn)
      return;
    state.page = parseInt(btn.dataset.page, 10);

    renderGrid();
    window.scrollTo({ top: document.querySelector(".filter-bar").offsetTop - 90, behavior: "smooth" });
  });

  /*Khởi tạo*/
  document.addEventListener("DOMContentLoaded", () => {
    renderGrid();
  });
}

// Lệnh thực thi khi ở trang chi tiết sản phẩm
if (window.location.pathname.includes("chitietsanpham.html")) {
  const productId = new URLSearchParams(location.search).get("id");
  const product = PRODUCTS.find(p => p.id === productId);

  function initPage() {
    if (!product) {
      document.getElementById("notFound").classList.remove("d-none");
      return;
    }

    document.title = product.name + " - Đặc Sản Lên Men";
    document.getElementById("breadcrumbName").textContent = CAT_LABEL[product.cat] + " / " + product.name;

    const img = document.getElementById("pImage");
    img.alt = product.name;
    img.src = product.image;

    document.getElementById("pCat").textContent = CAT_LABEL[product.cat] || "";
    document.getElementById("pName").textContent = product.name;
    document.getElementById("pPrice").textContent = "Giá: " + formatVND(product.price);
    document.getElementById("pDesc").textContent = product.desc;
    document.getElementById("productIntro").innerHTML = `<p>${product.intro || product.desc}</p>`;

    document.getElementById("detailRoot").classList.remove("d-none");
  }

  const btnAddCart = document.getElementById("btnAddCart");

  function addToCart() {
    const soluong = parseInt(document.getElementById("soluong").value);
    const currentUser = JSON.parse(sessionStorage.getItem("loginState"));

    if (!isLogin()) {
      alert("Vui lòng đăng nhập trước khi mua hàng!");
      return;
    }

    if (soluong < 1) {
      alert("Số lượng không hợp lệ!");
      return;
    }

    // Lưu thông tin giỏ hàng gồm 1 mảng, mỗi món gồm id sp và số lượng
    var currentUserCart = JSON.parse(localStorage.getItem(currentUser.user)) || [];

    const isProductExisted = currentUserCart.find(c => c.id === productId);

    if (isProductExisted)
      isProductExisted.sl += soluong;
    else {
      const prod = {
        id: productId,
        sl: soluong
      };

      currentUserCart.push(prod);
    }

    localStorage.setItem(currentUser.user, JSON.stringify(currentUserCart));

    alert("Đặt hàng thành công");
  }

  // Thêm sự kiện
  btnAddCart.addEventListener("click", () => {
    addToCart();
    numberOfProductOnCartRender();
  });
  document.addEventListener("DOMContentLoaded", initPage);
}

// Đoạn lệnh thực thi khi ở trang giohang

if (window.location.pathname.includes("giohang.html")) {
  function showCart() {
    // Lấy Username hiện tại
    const currentUser = getCurrentUsername() || [];

    var userCart = JSON.parse(localStorage.getItem(currentUser)) || [];

    var tbody = document.getElementById("cartDetail").getElementsByTagName("tbody")[0];
    tbody.innerHTML = "";

    totalPrice = 0;

    for (var product of userCart) {

      var item = PRODUCTS.find(p => p.id === product.id);
      var photo = item.image;
      var name = item.name;
      var price = parseInt(item.price);
      var detail = item.desc;
      var number = parseInt(product.sl);

      var tr = document.createElement("tr");

      /* ô hình */

      var tdPhoto = document.createElement("td");
      tdPhoto.innerHTML = "<img src='" + photo + "' class='cart-img shadow-sm'>";

      /* ô tên */

      var tdName = document.createElement("td");
      tdName.innerHTML = name;

      /* ô mô tả */

      var tdDetail = document.createElement("td");
      tdDetail.innerHTML = detail;

      /* ô giá */

      var tdPrice = document.createElement("td");
      tdPrice.innerHTML = formatVND(price);


      /* ô số lượng */

      var tdNumber = document.createElement("td");
      tdNumber.innerHTML = `<div class="d-flex justify-content-center align-items-center gap-2"><button class="btn btn-outline-secondary btn-sm" onclick="changeQuantity('${item.id}', -1)">-</button><span>${number}</span><button class="btn btn-outline-secondary btn-sm" onclick="changeQuantity('${item.id}', 1)">+</button></div>`;

      /* ô thành tiền */

      var amount = price * number;
      totalPrice += amount;

      var tdAmount = document.createElement("td");
      tdAmount.innerHTML = formatVND(amount);

      /* ô xóa */

      var tdRemove = document.createElement("td");

      var a = document.createElement("a");

      a.href = "#";

      /* a.dataset.code = key; */

      a.className = "btn btn-outline-danger btn-sm";

      a.innerHTML = "<i class='fa fa-trash'></i>";

      a.onclick = function () {
        removeItemOnCart(item.id);
      };
      tdRemove.appendChild(a);

      /* ghép các ô */

      tr.appendChild(tdPhoto);
      tr.appendChild(tdName);
      tr.appendChild(tdDetail);
      tr.appendChild(tdPrice);
      tr.appendChild(tdNumber);
      tr.appendChild(tdAmount);
      tr.appendChild(tdRemove);

      /* thêm dòng vào tbody */

      tbody.appendChild(tr);
    }
    document.getElementById("totalPrice").innerHTML = formatVND(totalPrice);
    if (totalPrice == 0) {

      tbody.innerHTML = "<tr><td colspan='7' class='py-5'>" + "<i class='fa-solid fa-cart-shopping fa-3x text-secondary'></i>" + "<h5 class='mt-3'>Giỏ hàng đang trống</h5>" + "</td></tr>";

    }
  }

  // xóa //
  function removeItemOnCart(productID) {
    if (confirm("Bạn có chắc chắn muốn xóa sản phẩm này khỏi giỏ hàng không?")) {
      var userCart = JSON.parse(localStorage.getItem(getCurrentUsername())) || [];

      if (!userCart)
        return;

      userCart = userCart.filter(p => p.id !== productID);

      localStorage.setItem(getCurrentUsername(), JSON.stringify(userCart));
      showCart();
      numberOfProductOnCartRender();

    }
  }

  //xác nhận đặt hàng//

  function confirmOrder() {
    if (!isLogin()) {
      return;
    }
    if (totalPrice == 0) {
      alert("Giỏ hàng đang trống!");
      return;
    }
    if (confirm("Bạn có chắc chắn muốn đặt hàng không?")) {
      alert("Đặt hàng thành công!");
      localStorage.removeItem(getCurrentUsername());
      showCart();
      numberOfProductOnCartRender();
    }
  }

  // tăng giảm số lượng sp //

  function changeQuantity(id, value) {
    let userCart = JSON.parse(localStorage.getItem(getCurrentUsername())) || [];

    const item = userCart.find(p => p.id === id);

    if (!item) return;

    item.sl += value;

    if (item.sl <= 0) {
      if (confirm("Xóa sản phẩm khỏi giỏ hàng?")) {
        removeItemOnCart(item.id);
        showCart();
        numberOfProductOnCartRender();
        return;
      } else {
        return;
      }
    }

    if (item.sl > 100) {
      item.sl = 100;
    }

    localStorage.setItem(getCurrentUsername(), JSON.stringify(userCart));

    showCart();
  }

  document.getElementById("confirmBtn").addEventListener("click", confirmOrder);

  document.addEventListener("DOMContentLoaded", () => {
    if (isLogin())
      showCart();
    else {
      if (confirm("Bạn có muốn đi đến trang đăng nhập."))
        window.location.href = "dangnhap.html";
      else
        window.history.back();
    }
  });
}

if (window.location.pathname.includes("hoso.html")) {
  const hotenText = document.getElementById("hoten");
  const emailText = document.getElementById("email");
  const usernameText = document.getElementById("username");
  const ngaysinhText = document.getElementById("ngaysinh");

  function loadInfo() {
    if (!isLogin()) {
      window.location.href = "trangchu.html";
      return;
    }
    const users = JSON.parse(localStorage.getItem("users"));
    const currentUsername = getCurrentUsername();

    if (!currentUsername)
      return;

    const user = users.find(u => u.username === currentUsername);

    hotenText.innerText += " " + user.hoten;
    emailText.innerText = user.email;
    usernameText.innerText = currentUsername;
    ngaysinhText.innerText = new Date(user.ngaysinh).toLocaleDateString("vi-VN");
  }

  document.getElementById("deleteAccount").addEventListener("click",() => {
    if (confirm("Bạn có chắc muốn xóa tài khoản này không.")) {
      // Xóa tài khoản
      var users = JSON.parse(localStorage.getItem("users"));
      users = users.filter(u => u.username != getCurrentUsername());
      localStorage.setItem("users", JSON.stringify(users));
      // Xóa giỏ hàng
      localStorage.removeItem(getCurrentUsername());
      changeLoginState(false);
      window.location.href = "trangchu.html";
    }
  });

  loadInfo();
}