import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonPage,
  IonSpinner,
  IonText,
  IonTextarea,
  IonTitle,
  IonToggle,
  IonToolbar,
  useIonRouter,
} from '@ionic/react';
import { useTasks } from '../hooks/useTasks';

// Sirve para crear (/tasks/new) y para editar (/tasks/:id/edit).
export default function TaskFormPage() {
  const { id } = useParams();
  const { tasks, loading, addTask, updateTask } = useTasks();
  const router = useIonRouter();
  const editing = id !== undefined;
  const task = editing ? tasks.find((t) => t.id === Number(id)) : undefined;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setCompleted(task.completed);
    }
  }, [task]);

  const save = async () => {
    if (!title.trim()) return setError('El titulo es obligatorio');
    setBusy(true);
    const message = editing
      ? await updateTask(Number(id), { title: title.trim(), description: description.trim(), completed })
      : await addTask({ title: title.trim(), description: description.trim() });
    setBusy(false);
    if (message) return setError(message);
    if (!editing) {
      setTitle('');
      setDescription('');
    }
    router.canGoBack() ? router.goBack() : router.push('/tasks', 'back', 'replace');
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tasks" />
          </IonButtons>
          <IonTitle>{editing ? 'Editar tarea' : 'Nueva tarea'}</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        {editing && !task && loading ? (
          <div className="center-fill"><IonSpinner name="crescent" /></div>
        ) : editing && !task ? (
          <p className="empty">La tarea no existe o fue eliminada.</p>
        ) : (
          <>
            <IonList inset>
              <IonItem>
                <IonInput label="Titulo" labelPlacement="floating" maxlength={120} counter value={title}
                  onIonInput={(e) => { setTitle(e.detail.value ?? ''); setError(null); }} />
              </IonItem>
              <IonItem>
                <IonTextarea label="Descripcion" labelPlacement="floating" autoGrow rows={3} value={description}
                  onIonInput={(e) => setDescription(e.detail.value ?? '')} />
              </IonItem>
              {editing && (
                <IonItem>
                  <IonToggle checked={completed} onIonChange={(e) => setCompleted(e.detail.checked)}>
                    Completada
                  </IonToggle>
                </IonItem>
              )}
            </IonList>
            {error && (
              <IonText color="danger">
                <p className="ion-padding-start">{error}</p>
              </IonText>
            )}
            <IonButton expand="block" disabled={busy} onClick={save}>
              {busy ? <IonSpinner name="dots" /> : editing ? 'Guardar cambios' : 'Crear tarea'}
            </IonButton>
          </>
        )}
      </IonContent>
    </IonPage>
  );
}
