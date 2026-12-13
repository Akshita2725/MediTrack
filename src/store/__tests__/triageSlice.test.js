import triageReducer, {
  addTriageAlert,
  resolveTriageAlert,
  setPriorityFilter,
  updateBedCount,
  resetTriageDemo,
  selectTriageAlerts,
  selectActiveAlertsCount,
  selectBedStatistics
} from '../triageSlice.js';

describe('triageSlice reducer and selectors', () => {
  test('returns initial state with 3 active alerts and bed statistics', () => {
    const state = triageReducer(undefined, { type: '@@INIT' });
    expect(state.alerts).toHaveLength(3);
    expect(selectActiveAlertsCount({ triage: state })).toBe(3);
    expect(selectBedStatistics({ triage: state }).occupiedBeds).toBe(21);
  });

  test('addTriageAlert prepends alert and updates ER bay and occupied bed counts', () => {
    const initial = triageReducer(undefined, { type: '@@INIT' });
    const next = triageReducer(
      initial,
      addTriageAlert({
        patientName: 'Liam Carter',
        age: 50,
        condition: 'Acute Chest Pain',
        priority: 'Emergency',
        room: 'ER Trauma 01'
      })
    );

    expect(next.alerts).toHaveLength(4);
    expect(next.alerts[0].patientName).toBe('Liam Carter');
    expect(next.beds.erBaysFree).toBe(3);
    expect(next.beds.occupiedBeds).toBe(22);
  });

  test('resolveTriageAlert marks alert resolved and decrements active count', () => {
    const initial = triageReducer(undefined, { type: '@@INIT' });
    const next = triageReducer(initial, resolveTriageAlert('alt-101'));

    expect(next.alerts.find((a) => a.id === 'alt-101').resolved).toBe(true);
    expect(selectActiveAlertsCount({ triage: next })).toBe(2);
  });

  test('setPriorityFilter filters alerts via selectTriageAlerts', () => {
    const initial = triageReducer(undefined, { type: '@@INIT' });
    const next = triageReducer(initial, setPriorityFilter('Emergency'));
    const filtered = selectTriageAlerts({ triage: next });

    expect(filtered).toHaveLength(1);
    expect(filtered[0].priority).toBe('Emergency');
  });

  test('updateBedCount clamps occupied beds between 0 and totalBeds, and resetTriageDemo restores defaults', () => {
    const initial = triageReducer(undefined, { type: '@@INIT' });
    const maxed = triageReducer(initial, updateBedCount({ delta: 50 }));
    expect(maxed.beds.occupiedBeds).toBe(30);

    const reset = triageReducer(maxed, resetTriageDemo());
    expect(reset.beds.occupiedBeds).toBe(21);
    expect(reset.filterPriority).toBe('ALL');
  });
});
