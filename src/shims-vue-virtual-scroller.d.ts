declare module 'vue-virtual-scroller' {
  import { DefineComponent, Component } from 'vue'
  
  export const RecycleScroller: DefineComponent<{
    items: any[];
    keyField?: string;
    direction?: string;
    listTag?: string;
    itemTag?: string;
    minItemSize?: number;
    sizeField?: string;
    typeField?: string;
    buffer?: number;
    pageMode?: boolean;
    prerender?: number;
    emitUpdate?: boolean;
  }, {}, any>

  export const DynamicScroller: DefineComponent<any, {}, any>
  export const DynamicScrollerItem: DefineComponent<any, {}, any>
}

declare module 'vue-virtual-scroller/dist/vue-virtual-scroller.css' {
  const content: any
  export default content
} 