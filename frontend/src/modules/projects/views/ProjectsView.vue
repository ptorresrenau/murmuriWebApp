<template>
  <div class="overflow-x-auto w-full">
    <table class="table">
      <!-- head -->
      <thead>
        <tr>
          <th></th>
          <th>Proyecto</th>
          <th>Tareas</th>
          <th>Avance</th>
        </tr>
      </thead>
      <tbody>
        <!-- row 2 -->
        <tr
          v-for="(project, index) in projectStore.projectList"
          :key="project.id"
          class="hover:bg-base-300"
        >
          <th>{{ index + 1 }}</th>
          <td>{{ project.name }}</td>
          <td>{{ project.tasks.length }}</td>
          <td>
            <progress
              class="progress progress-accent w-56"
              :value="
                projectStore.projectsWithCompletion.find((p) => p.id === project.id)?.completion
              "
              max="100"
            ></progress>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <input-modal
    :open="modalOpen"
    title="Nuevo proyecto"
    @close="modalOpen = false"
    @value="projectStore.addProject"
  />
  <custom-modal :open="customModalOpen" @close="customModalOpen = false" />

  <fab-button @click="modalOpen = true">
    <like-icon />
  </fab-button>

  <fab-button position="bottom-left" @click="customModalOpen = true">
    <like-icon />
  </fab-button>
</template>

<script lang="ts" setup>
import CustomModal from '@/modules/common/components/CustomModal.vue';
import FabButton from '@/modules/common/components/FabButton.vue';
import InputModal from '@/modules/common/components/InputModal.vue';
import LikeIcon from '@/modules/common/icons/LikeIcon.vue';
import { ref } from 'vue';
import { useProjectsStore } from '../store/projects.store';

const modalOpen = ref(false);
const customModalOpen = ref(false);

const projectStore = useProjectsStore();

// const onNewValue = (message: string) => {
//   projectStore.projectList.push({
//     id: '3',
//     name: message,
//     tasks: [],
//   });
// };
</script>
