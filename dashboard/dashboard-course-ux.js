/* Phase 4.2E — session-only course records and mobile dashboard navigation. */
(() => {
  const dashboardSide = document.querySelector('.side');
  const dashboardNav = document.querySelector('.side .nav');
  const courseMount = document.querySelector('#courses');
  const addCourseButton = document.querySelector('#add-course');
  const courseDrawer = document.querySelector('#record-drawer');

  if (!dashboardSide || !dashboardNav || !courseMount || !addCourseButton || !courseDrawer) return;

  const style = document.createElement('style');
  style.textContent = `
    .mobile-nav-toggle{display:none;width:100%;min-height:48px;align-items:center;justify-content:space-between;gap:12px;border:1px solid #5a514c;background:#292321;color:#fff;padding:11px 13px;font:700 11px/1 Arial,sans-serif;letter-spacing:.1em;text-transform:uppercase;cursor:pointer}
    .mobile-nav-toggle span{font:400 22px/1 Georgia,serif}.mobile-nav-toggle[aria-expanded="true"] span{transform:rotate(45deg)}
    .course{grid-template-columns:minmax(0,150px) minmax(0,1fr) auto;align-items:start}.course-actions{display:flex;align-items:center;gap:8px}.course-actions button{min-height:40px;padding:8px 10px;border:1px solid var(--wine);background:transparent;color:var(--wine);font-weight:700;cursor:pointer}.course-actions button:hover,.course-actions button:focus-visible{background:var(--wine);color:#fff}.course-actions .course-remove-inline{border-color:#9b777b;color:#6b1f2c}.course-actions .course-remove-inline:hover,.course-actions .course-remove-inline:focus-visible{background:#6b1f2c;color:#fff;border-color:#6b1f2c}.course-summary{min-width:0}.course-summary span,.course-summary em{overflow-wrap:anywhere}.course-drawer-actions{display:flex;flex-wrap:wrap;gap:10px;border-top:1px solid var(--line);padding-top:20px;margin-top:20px}.course-drawer-actions button{min-height:44px;padding:10px 14px;border:1px solid var(--wine);font-weight:700;cursor:pointer}.course-save{background:var(--wine);color:#fff}.course-cancel,.course-remove{background:transparent;color:var(--wine)}.course-remove{margin-right:auto}.course-remove-confirm{display:none;align-items:center;gap:10px;flex-wrap:wrap;width:100%;padding:12px;border:1px solid #c8ad73;background:#f3ece2;color:#4b111b}.course-remove-confirm.is-visible{display:flex}.course-remove-confirm button{min-height:40px;padding:8px 10px;border:1px solid var(--wine);background:var(--wine);color:#fff;font-weight:700;cursor:pointer}
    @media(max-width:950px){.side{padding:16px clamp(16px,4vw,28px)}.brand{margin-bottom:14px}.site-link,.proposal-return{margin:0 0 12px 70px}.mobile-nav-toggle{display:flex}.side .nav{display:none;margin-top:12px}.side.is-nav-open .nav{display:grid}.side-note{display:none}.main{padding:26px clamp(16px,4vw,32px) 48px}.course{grid-template-columns:minmax(0,1fr) auto}.course>strong{grid-column:1/-1}.course-actions{justify-self:end}}
    @media(max-width:600px){.course{display:block}.course-actions{margin-top:12px}.drawer{width:100%}.drawer-head{padding:16px}.drawer-body{padding:16px}.course-drawer-actions{display:grid;grid-template-columns:1fr 1fr}.course-drawer-actions .course-remove{grid-column:1/-1}.course-remove-confirm{grid-column:1/-1}.course-remove-confirm button{width:100%}}
  `;
  document.head.append(style);

  dashboardNav.id = 'dashboard-nav';
  const mobileNavToggle = document.createElement('button');
  mobileNavToggle.className = 'mobile-nav-toggle';
  mobileNavToggle.id = 'dashboard-nav-toggle';
  mobileNavToggle.type = 'button';
  mobileNavToggle.setAttribute('aria-controls', 'dashboard-nav');
  mobileNavToggle.setAttribute('aria-expanded', 'false');
  mobileNavToggle.innerHTML = 'Dashboard sections <span aria-hidden="true">+</span>';
  dashboardNav.before(mobileNavToggle);
  mobileNavToggle.addEventListener('click', () => {
    const open = dashboardSide.classList.toggle('is-nav-open');
    mobileNavToggle.setAttribute('aria-expanded', String(open));
  });
  dashboardNav.addEventListener('click', event => {
    if (!event.target.closest('button[data-view-target]')) return;
    dashboardSide.classList.remove('is-nav-open');
    mobileNavToggle.setAttribute('aria-expanded', 'false');
  });

  const courseRecords = data.map(([display, description, pairing]) => {
    const [number, ...titleParts] = display.split(' — ');
    return { number, title: titleParts.join(' — ') || display, description, pairing };
  });
  data.splice(0, data.length, ...courseRecords);

  let editingCourseIndex = null;
  let editingNewCourse = false;
  const escapeHtml = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const renderCourses = () => {
    courseMount.innerHTML = data.map((course, index) => `
      <article class="course" data-course-index="${index}">
        <strong>${escapeHtml(course.number)} — ${escapeHtml(course.title)}</strong>
        <div class="course-summary"><span>${escapeHtml(course.description)}</span><em>${escapeHtml(course.pairing)}</em></div>
        <div class="course-actions"><button data-edit-course="${index}" type="button">Edit</button><button class="course-remove-inline" data-remove-course="${index}" type="button">Remove</button></div>
      </article>`).join('');
  };
  renderCourses();

  const replacementAddButton = addCourseButton.cloneNode(true);
  addCourseButton.replaceWith(replacementAddButton);

  const drawerTitle = document.querySelector('#drawer-title');
  const drawerEyebrow = document.querySelector('#drawer-eyebrow');
  const drawerFields = document.querySelector('#drawer-fields');
  const drawerSummaryTitle = document.querySelector('#drawer-summary-title');
  const drawerSummaryCopy = document.querySelector('#drawer-summary-copy');
  const drawerPlacement = document.querySelector('#drawer-placement');
  const defaultDrawerActions = document.querySelector('#record-form > .actions');

  const openCourseEditor = (index, trigger, options = {}) => {
    const course = options.newCourse ? { number: `Course ${data.length + 1}`, title: '', description: '', pairing: '' } : data[index];
    if (!course) return;
    editingCourseIndex = index;
    editingNewCourse = Boolean(options.newCourse);
    lastTrigger = trigger;
    drawerEyebrow.textContent = 'Wine dinner course';
    drawerTitle.textContent = `${course.number} — ${course.title}`;
    drawerSummaryTitle.textContent = 'Course record';
    drawerSummaryCopy.textContent = editingNewCourse ? 'Add the new course details. It will appear only after you save.' : 'Edit or remove this course while the menu keeps its approved presentation.';
    drawerPlacement.hidden = true;
    defaultDrawerActions.hidden = true;
    drawerFields.innerHTML = `
      <div class="fields"><div class="field"><label for="course-number">Course number</label><input id="course-number" value="${escapeHtml(course.number)}"></div><div class="field"><label for="course-title">Course title</label><input id="course-title" value="${escapeHtml(course.title)}"></div></div>
      <div class="field"><label for="course-description">Description / components</label><textarea id="course-description">${escapeHtml(course.description)}</textarea></div>
      <div class="field"><label for="course-pairing">Wine pairing</label><input id="course-pairing" value="${escapeHtml(course.pairing)}"></div>
      <div class="course-drawer-actions"><button class="course-remove" id="course-remove" type="button" ${editingNewCourse ? 'hidden' : ''}>Remove course</button><button class="course-cancel" id="course-cancel" type="button">Cancel</button><button class="course-save" id="course-save" type="button">${editingNewCourse ? 'Add course' : 'Save course'}</button><div class="course-remove-confirm" id="course-remove-confirmation"><strong>Remove this course?</strong><span>This only changes this demo during the current session.</span><button id="course-remove-confirm" type="button">Confirm remove</button></div></div>`;
    courseDrawer.classList.add('open');
    courseDrawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => document.querySelector('#course-number')?.focus(), 0);
  };

  const closeCourseEditor = () => {
    drawerPlacement.hidden = false;
    defaultDrawerActions.hidden = false;
    editingCourseIndex = null;
    editingNewCourse = false;
    closeDrawer();
  };

  courseMount.addEventListener('click', event => {
    const editButton = event.target.closest('[data-edit-course]');
    if (editButton) {
      openCourseEditor(Number(editButton.dataset.editCourse), editButton);
      return;
    }
    const removeButton = event.target.closest('[data-remove-course]');
    if (removeButton) {
      openCourseEditor(Number(removeButton.dataset.removeCourse), removeButton);
      setTimeout(() => document.querySelector('#course-remove-confirmation')?.classList.add('is-visible'), 0);
    }
  });
  replacementAddButton.addEventListener('click', event => {
    openCourseEditor(data.length, event.currentTarget, { newCourse: true });
  });
  document.addEventListener('click', event => {
    if (event.target.closest('#course-cancel')) closeCourseEditor();
    if (event.target.closest('#course-save') && editingCourseIndex !== null) {
      const record = {
        number: document.querySelector('#course-number').value.trim() || `Course ${editingNewCourse ? data.length + 1 : editingCourseIndex + 1}`,
        title: document.querySelector('#course-title').value.trim() || 'Untitled course',
        description: document.querySelector('#course-description').value.trim(),
        pairing: document.querySelector('#course-pairing').value.trim()
      };
      if (editingNewCourse) data.push(record); else data[editingCourseIndex] = record;
      renderCourses();
      flash(editingNewCourse ? 'Course added to this wine dinner.' : 'Course saved. The wine dinner preview now uses this version.');
      closeCourseEditor();
    }
    if (event.target.closest('#course-remove')) document.querySelector('#course-remove-confirmation')?.classList.add('is-visible');
    if (event.target.closest('#course-remove-confirm') && editingCourseIndex !== null) {
      data.splice(editingCourseIndex, 1);
      data.forEach((course, index) => { course.number = `Course ${index + 1}`; });
      renderCourses();
      flash('Course removed from this demo.');
      closeCourseEditor();
    }
  });

  document.addEventListener('click', event => {
    if (!event.target.closest('#drawer-close') && event.target !== courseDrawer) return;
    if (editingCourseIndex !== null) {
      drawerPlacement.hidden = false;
      defaultDrawerActions.hidden = false;
      editingCourseIndex = null;
      editingNewCourse = false;
    }
  }, true);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || editingCourseIndex === null) return;
    drawerPlacement.hidden = false;
    defaultDrawerActions.hidden = false;
    editingCourseIndex = null;
    editingNewCourse = false;
  }, true);
})();
