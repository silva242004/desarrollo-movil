import {
  IonCheckbox,
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
} from '@ionic/react';
import { createOutline, trashOutline } from 'ionicons/icons';
import type { Task } from '../types';

interface Props {
  task: Task;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

// Deslizar a la izquierda muestra Editar y Eliminar.
export default function TaskItem({ task, onToggle, onEdit, onDelete }: Props) {
  return (
    <IonItemSliding>
      <IonItem>
        <IonCheckbox
          slot="start"
          checked={task.completed}
          onIonChange={() => onToggle(task)}
          aria-label={task.completed ? 'Marcar como pendiente' : 'Marcar como completada'}
        />
        <IonLabel className={task.completed ? 'task-done' : undefined} onClick={() => onEdit(task)}>
          <h2>{task.title}</h2>
          {task.description && <p>{task.description}</p>}
          <p className="task-date">{new Date(task.created_at).toLocaleString('es-CO')}</p>
        </IonLabel>
      </IonItem>
      <IonItemOptions side="end">
        <IonItemOption onClick={() => onEdit(task)}>
          <IonIcon slot="icon-only" icon={createOutline} />
        </IonItemOption>
        <IonItemOption color="danger" onClick={() => onDelete(task)}>
          <IonIcon slot="icon-only" icon={trashOutline} />
        </IonItemOption>
      </IonItemOptions>
    </IonItemSliding>
  );
}
