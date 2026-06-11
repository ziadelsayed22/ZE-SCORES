document.addEventListener("DOMContentLoaded", () => {
    
    // 1. إعدادات الـ API الخاص بـ Football-Data.org
    const API_KEY = "bd471cec253448a684857b25236f5af1"; // حط الـ Token بتاعك هنا مكان النص ده
    const LEAGUE_ID = "PL"; // كمثال: PL للدوري الإنجليزي، CL لدوري الأبطال
    
    // عناصر النافذة المنبثقة (زي ما هي عندك)
    const modal = document.getElementById("infoModal");
    const modalTitle = document.getElementById("modalTitle");
    const standingBody = document.getElementById("standingBody");
    const teamMatchesList = document.getElementById("teamMatchesList");
    const closeBtn = document.querySelector(".close-btn");

    // إضافة حدث الضغط على أي منتخب/فريق
    const teams = document.querySelectorAll('.team');
    teams.forEach(teamBtn => {
        teamBtn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const teamId = teamBtn.getAttribute('data-team-id'); // نصيحة: استخدم ID الفريق من الـ API بدل اسمه
            const teamName = teamBtn.getAttribute('data-team');
            
            // تشغيل دالة جلب البيانات الديناميكية
            if (teamId) {
                await fetchTeamDataFromAPI(teamId, teamName);
            }
        });
    });

    // 2. دالة جلب البيانات من الـ API مباشرة
    async function fetchTeamDataFromAPI(teamId, teamName) {
        try {
            // أ: جلب جدول الترتيب (Standings)
            const standingResponse = await fetch(`https://api.football-data.org/v4/competitions/${LEAGUE_ID}/standings`, {
                headers: { 'X-Auth-Token': API_KEY }
            });
            const standingData = await standingResponse.json();

            // ب: جلب مباريات الفريق (Matches)
            const matchesResponse = await fetch(`https://api.football-data.org/v4/teams/${teamId}/matches?status=SCHEDULED,LIVE,FINISHED`, {
                headers: { 'X-Auth-Token': API_KEY }
            });
            const matchesData = await matchesResponse.json();

            // ج: استخراج جدول المجموعة أو الدوري الخاص بالفريق المحدد
            // الـ API بيرجع جدول كامل، إحنا بندور على السطر اللي فيه فرقتنا
            const mainStanding = standingData.standings[0].table; 

            // د: تشغيل الـ Modal بالبيانات الجديدة الحقيقية
            showModal(teamName, mainStanding, matchesData.matches);

        } catch (error) {
            console.error("عفواً، حدث خطأ أثناء جلب البيانات من الـ API:", error);
            alert("فشل في تحميل البيانات الحية، تأكد من الـ API Key");
        }
    }

    // 3. دالة بناء وعرض النافذة بالبيانات الحية
    function showModal(name, standingTable, matches) {
        modalTitle.innerText = `🏆 ${name}`;
        
        // بناء جدول الترتيب من الـ API
        standingBody.innerHTML = "";
        standingTable.forEach(team => {
            const row = document.createElement("tr");
            if (team.team.name === name || team.team.id == name) {
                row.classList.add("highlight-row"); 
            }
            row.innerHTML = `
                <td>${team.position}</td>
                <td><img src="${team.team.crest}" width="20" /> ${team.team.name}</td>
                <td>${team.points}</td>
            `;
            standingBody.appendChild(row);
        });

        // بناء قائمة المباريات من الـ API
        teamMatchesList.innerHTML = "";
        // هناخد آخر 3 مباريات كمثال عشان القائمة ما تبقاش طويلة جداً
        const limitedMatches = matches.slice(0, 5); 
        
        limitedMatches.forEach(match => {
            const li = document.createElement("li");
            
            // تحويل التاريخ والوقت لشكل مقروء
            const matchDate = new Date(match.utcDate).toLocaleString('ar-EG', {
                month: 'numeric', day: 'numeric', hour: '2-digit', minute:'2-digit'
            });

            // عرض الماتش والنتيجة لو خلص أو شغال
            const homeScore = match.score.fullTime.home ?? "-";
            const awayScore = match.score.fullTime.away ?? "-";
            
            li.innerText = `${match.homeTeam.name} ${homeScore} × ${awayScore} ${match.awayTeam.name} (${matchDate})`;
            teamMatchesList.appendChild(li);
        });

        // إظهار النافذة
        modal.style.display = "flex";
    }

    // إغلاق النافذة (زي ما هي عندك)
    closeBtn.addEventListener('click', () => { modal.style.display = "none"; });
    window.addEventListener('click', (e) => { if (e.target === modal) { modal.style.display = "none"; } });
});