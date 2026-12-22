import { useState, type JSX, type SyntheticEvent } from 'react';
import { SheetFrame, SheetFrameBody, SheetFrameFooter, useSheetFrame } from '../../../components/SheetDialog/SheetFrame';
import { Field, describeField } from '../FormField';
import type { Survey } from '../survey';
import type { GridPage } from './gridDialog';
import type { GridActions } from './useGridActions';
import { useDialogRun, type DialogRun } from './useDialogRun';

interface PageDialogProps {
  survey: Survey;
  /** The page to rename, or null to insert one. */
  page: GridPage | null;
  /** For an insertion: the page it comes after (null: at the end of the survey). */
  afterPageId: string | null;
  actions: GridActions;
  onClose: () => void;
}

/** The delete button of an existing page, drawn at the left of the footer (the server refuses a page that is not empty). */
function removalOf(_run: DialogRun, _page: GridPage | null, _props: PageDialogProps): JSX.Element | null {
  if (!_page) return null;
  const remove = (): void => void _run.run(() => _props.actions.removePage({ surveyId: _props.survey.id, pageId: _page.id }));
  return <button type="button" className="btn btn-danger" disabled={_run.pending} onClick={remove}>Supprimer la page</button>;
}

/** « Renommer la page » / « Insérer une page »: its title, and for an existing page the way to delete it (refused unless empty). */
export function PageDialog(_props: PageDialogProps): JSX.Element {
  const { survey, page, afterPageId, actions, onClose } = _props;
  const frame = useSheetFrame();
  const sending: DialogRun = useDialogRun(frame);
  const [title, setTitle] = useState<string>(page?.title ?? '');
  const onSubmit = (_event: SyntheticEvent): void => {
    _event.preventDefault();
    if (title.trim() === '') return sending.refuse('Saisissez le titre de la page.');
    void sending.run(() => (page ? actions.renamePage({ surveyId: survey.id, pageId: page.id, title: title.trim() }) : actions.addPage({ surveyId: survey.id, afterPageId, title: title.trim() })));
  };
  return (
    <div className="gestion">
      <SheetFrame {...frame} title={page ? `Renommer la page ${page.rank}` : 'Insérer une page'} onClose={onClose} onSubmit={onSubmit}>
        <SheetFrameBody refusal={sending.refusal}>
          <div className="grille-champs">
            <Field id={`${frame.id}-title`} label="Titre de la page" required error={undefined}>
              <input id={`${frame.id}-title`} className="champ-pleine" type="text" value={title} onChange={(_event): void => setTitle(_event.target.value)} {...describeField(`${frame.id}-title`, undefined)} />
            </Field>
            {page ? <p className="note">Une page se supprime seulement quand elle est vide.</p> : null}
          </div>
        </SheetFrameBody>
        <SheetFrameFooter submitLabel="Enregistrer" pending={sending.pending} onCancel={frame.close} extra={removalOf(sending, page, _props)} />
      </SheetFrame>
    </div>
  );
}
