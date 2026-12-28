<script lang="ts">
import { use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { BarChart } from "echarts/charts";
import {
  GridComponent,
  VisualMapContinuousComponent,
  DatasetComponent,
} from "echarts/components";
import VChart, { THEME_KEY } from "vue-echarts";
import { ref, defineComponent, computed } from "vue";
import type { StringTension } from "@/components/modules/guitarTension/services/StringTension";

use([
  CanvasRenderer,
  GridComponent,
  VisualMapContinuousComponent,
  BarChart,
  DatasetComponent,
]);

export default defineComponent({
  name: "TensionChart",
  components: {
    VChart,
  },
  provide: {
    [THEME_KEY]: "light",
  },
  props: {
    stringTensions: Object,
  },
  setup(props) {
    const source = computed(() =>
      props.stringTensions
        .map((string: StringTension) => [
          string.getTensionInKg(),
          string.note.name,
        ])
        .reverse()
    );

    const option = ref({
      dataset: {
        source: source,
      },
      grid: { outerBoundsMode: "same" },
      xAxis: { name: "" },
      yAxis: { type: "category" },
      visualMap: {
        orient: "horizontal",
        left: "center",
        min: 5.5,
        max: 14,
        text: ["High Tension", "Low Tension"],
        // Map the score column to color
        dimension: 0,
        inRange: {
          color: ["#65B581", "#FFCE34", "#FD665F"],
        },
      },
      series: [
        {
          type: "bar",
          encode: {
            // Map the "tension" column to X axis.
            x: "tension",
            // Map the "string" column to Y axis
            y: "string",
          },
        },
      ],
    });
    const initOptions = {
      renderer: "canvas",
    };

    return { option, initOptions };
  },
});
</script>

<template>
  <div class="tension-chart-container w-full h-96 md:w-[500px] md:h-[550px]">
    <v-chart
      :option="option"
      class="tension-chart"
      :init-options="initOptions"
      autoresize
    />
  </div>
</template>

<style scoped></style>
