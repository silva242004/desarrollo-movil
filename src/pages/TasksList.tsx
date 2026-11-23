import { useMemo, useState } from 'react';
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonChip,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonLabel,
  IonList,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
  useIonAlert,
  useIonRouter,
  useIonToast,
} from '@ionic/react';
import { add, radioButtonOn } from 'ionicons/icons';
import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';
import TaskItem from '../components/TaskItem';
import UserAvatar, { displayName } from '../components/UserAvatar';
import type { Task } from '../types';

type Filter = 'all' | 'pending' | 'done';

export default function TasksList() {
  const { user } = useAuth();
  const { tasks, loading, error, realtime, fetchTasks, toggleTask, deleteTask } = useTasks();
  const router = useIonRouter();
  const [filter, setFilter] = useState<Filter>('all');
  const [presentAlert] = useIonAlert();
  const [presentToast] = useIonToast();

  const visible = useMemo(() => {
    if (filter === 'pending') return tasks.filter((t) => !t.completed);
    if (filter === 'done') return tasks.filter((t) => t.completed);
    return tasks;
  }, [tasks, filter]);

  const pending = tasks.filter((t) => !t.completed).length;

  const notify = (msg: string | null) => {
    if (msg) presentToast({ message: msg, duration: 2500, color: 'danger' });
  };

  const confirmDelete = (task: Task) =>
    presentAlert({
      header: 'Eliminar tarea',
      message: `Se eliminara "${task.title}".`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive', handler: () => { deleteTask(task.id).then(notify); } },
      ],
    });

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Mis tareas</IonTitle>
          <IonButtons slot="end">
            <IonButton routerLink="/profile" aria-label="Perfil">
              <UserAvatar user={user} size={32} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
        <IonToolbar>
          <IonSegment value={filter} onIonChange={(e) => setFilter(e.detail.value as Filter)}>
            <IonSegmentButton value="all"><IonLabel>Todas</IonLabel></IonSegmentButton>
            <IonSegmentButton value="pending">
              <IonLabel>Pendientes {pending > 0 && <IonBadge>{pending}</IonBadge>}</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="done"><IonLabel>Hechas</IonLabel></IonSegmentButton>
          </IonSegment>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <IonRefresher slot="fixed" onIonRefresh={async (e) => { await fetchTasks(); e.detail.complete(); }}>
          <IonRefresherContent />
        </IonRefresher>

        <div className="ion-padding-horizontal list-meta">
          <IonText color="medium">Hola, {displayName(user)}</IonText>
          <IonChip color={realtime === 'live' ? 'success' : realtime === 'offline' ? 'danger' : 'medium'}>
            <IonIcon icon={radioButtonOn} />
            <IonLabel>
              {realtime === 'live' ? 'En vivo' : realtime === 'offline' ? 'Sin realtime' : 'Conectando...'}
            </IonLabel>
          </IonChip>
        </div>

        {error && (
          <IonText color="danger">
            <p className="ion-padding">{error}</p>
          </IonText>
        )}

        {loading && tasks.length === 0 ? (
          <div className="center-fill"><IonSpinner name="crescent" /></div>
        ) : visible.length === 0 ? (
          <p className="empty">
            {filter === 'all' ? 'No tienes tareas. Toca + para crear una.' : 'No hay tareas en este filtro.'}
          </p>
        ) : (
          <IonList>
            {visible.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={(t) => toggleTask(t).then(notify)}
                onEdit={(t) => router.push(`/tasks/${t.id}/edit`)}
                onDelete={confirmDelete}
              />
            ))}
          </IonList>
        )}

        <IonFab slot="fixed" vertical="bottom" horizontal="end">
          <IonFabButton routerLink="/tasks/new" aria-label="Nueva tarea">
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>
      </IonContent>
    </IonPage>
  );
}
