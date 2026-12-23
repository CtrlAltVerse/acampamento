<div class="flex gap-3 my-3.5">
   <search id="search-videos" class="flex gap-1 border rounded py-1 px-2 w-full lg:w-2/3">
      <i class="ri-filter-2-line"></i>
      <input class="w-full" type="search" placeholder="Busca" x-model="videos.searchTerm">
   </search>
   <div class="flex gap-1 border rounded py-1 px-2 w-full lg:w-1/2">
      <i class="ri-apps-2-fill"></i>
   <select class="w-full dark:bg-neutral-700 dark:text-neutral-100" x-model="videos.cat">
      <template x-for="tag in videos.categories">
         <option class="first:italic first:font-bold" x-text="tag"></option>
      </template>
   </select>
   </div>
</div>

<div>
   <ul class="grid gap-y-1 gap-x-2.5 grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 list-none! ">
      <template x-for="video in videos.paged">
      <li class="mb-0">
         <button class="text-left cursor-pointer w-full" type="button" x-on:click.prevent="videos.current=video;videoCurrent.showModal()">
            <img class="aspect-video mb-1.5 w-full" x-bind:src="`https://i.ytimg.com/vi/${video.VideoID}/mqdefault.jpg`" alt=""/>
            <div class="font-semibold text-md line-clamp-3" x-bind:title="video.VideoTitle" x-text="video.VideoTitle"></div>
         </button>
      </li>
      </template>
   </ul>
   <div class="flex justify-center gap-3">
      <button class="border py-1 px-2 rounded cursor-pointer disabled:opacity-65 disabled:cursor-default" type="button" x-on:click.prevent="videos.page--" x-bind:disabled="videos.page===0"><i class="ri-arrow-left-line"></i> Anteriores</button>
      <div class="border border-transparent py-1 px-2 rounded" x-text="`${videos.page+1}/${videos.totalPages}`"></div>
      <button class="border py-1 px-2 rounded cursor-pointer disabled:opacity-65 disabled:cursor-default" type="button" x-on:click.prevent="videos.page++" x-bind:disabled="videos.page===(videos.totalPages-1)">Próximos <i class="ri-arrow-right-line"></i></button>
   </div>
</div>


<dialog id="videoCurrent" class="m-auto w-full max-w-3xl min-h-90 rounded-lg backdrop:z-45 backdrop:bg-neutral-900/60 dark:text-neutral-100 dark:bg-neutral-600" x-on:click.self="videos.current=false;videoCurrent.close()">
   <header class="flex justify-between items-center">
      <a class="block py-2 px-2.5 font-semibold no-underline!" target="_blank"  x-bind:href="`https://www.youtube.com/channel/${videos.current.ChannelID}`" x-text="videos.current.ChannelTitle"></a>
      <button class="py-2 px-2.5 cursor-pointer" x-on:click="videos.current=false;videoCurrent.close()"><i class="ri-close-line"></i></button>
   </header>
   <template x-if="videos.current">
      <iframe class="aspect-video size-full" x-bind:src="`https://www.youtube.com/embed/${videos.current.VideoID}?autoplay=1&rel=0`" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
   </template>
   <footer class="flex gap-2.5 px-2 py-1.5">
      <template x-for="video in videos.playlist">
         <button class="px-2 cursor-pointer rounded" x-bind:class="{'bg-neutral-600 dark:bg-neutral-100 text-neutral-100 dark:text-neutral-600': video.VideoPlaylistOrder === videos.current.VideoPlaylistOrder}" x-on:click="videos.current=video" x-text="video.VideoPlaylistOrder"></button>
      </template>
   </footer>
</dialog>
