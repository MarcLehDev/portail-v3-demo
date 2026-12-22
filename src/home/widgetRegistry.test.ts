import { SurveysWidget } from '../features/surveys/inprogress/SurveysWidget';
import { resolveWidget } from './widgetRegistry';

describe('widgetRegistry', () => {
  it('mounts the survey tile under the identifier the server lists', () => {
    expect(resolveWidget('sondages')).toBe(SurveysWidget);
  });

  it('knows nothing of an identifier no module registered', () => {
    expect(resolveWidget('inconnu')).toBeUndefined();
  });
});
