/* patient.js - patient portal: booking, my appointments, live queue, history */
(function () {
  const session = UI.initPage('patient');
  if (!session) return;
  const $ = id => document.getElementById(id);
  let rescheduleId = null; // set while the patient is moving an existing appointment

  UI.fillDoctors($('bk-doctor')); UI.fillDoctors($('lq-doctor'));
  $('bk-date').min = Store.today(); $('bk-date').value = Store.today();
  const mine = () => Store.get('appointments').filter(a => a.patientId === session.id);

})();
