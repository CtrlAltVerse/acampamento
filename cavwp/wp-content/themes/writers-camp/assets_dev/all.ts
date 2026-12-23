import Alpine from 'alpinejs'
import persist from '@alpinejs/persist'
import cav from '@ctrlaltvers/alpine'

Alpine.plugin(cav)
Alpine.plugin(persist)

window.Alpine = Alpine

Alpine.data('bonfire', function () {
   return {
      currentUrl: '',
      playing: false,
      bookmark: Alpine.$persist(null),
      midPoint: 160,
      videos: {
         page: 0,
         totalPages: 10,
         all: [],
         cat: '',
         categories: [],
         current: false,
         playlist: [],
         filtered: [],
         paged: [],
         searchTerm: '',
      },

      init() {
         const Url = new URL(location.href)
         this.currentUrl = Url.origin + Url.pathname

         this.enableBookmark()
         this.checkInitialLetter()

         this.$watch('$store.login.method', (method) => {
            if (['google', 'facebook'].includes(method)) {
               this.checkUser()
            }
         })

         if (document.body.classList.contains('page-videos')) {
            this.loadVideoGallery()
         }

         if (Url.searchParams.get('action')) {
            if (document.body.classList.contains('logged-in')) {
               return
            }

            const action = Url.searchParams.get('action')
            if ('rp' === action) {
               //@ts-expect-error
               this.$store.login.method = 'retrieve'
               //@ts-expect-error
               document.getElementById('login').showModal()

               //@ts-expect-error
               document.getElementById('rp_key').value =
                  Url.searchParams.get('key')

               //@ts-expect-error
               document.getElementById('rp_login').value =
                  Url.searchParams.get('login')

               history.replaceState(null, '', Url.origin + Url.pathname)
            }
            if ('login' === action) {
               //@ts-expect-error
               this.$store.login.method = 'login'
               //@ts-expect-error
               document.getElementById('login').showModal()
            }
            if ('signin' === action) {
               //@ts-expect-error
               this.$store.login.method = 'intro'
               //@ts-expect-error
               document.getElementById('login').showModal()
            }
         }
      },

      togglePlay() {
         this.playing = !this.playing
         const player = document.getElementById('player') as HTMLAudioElement

         if (this.playing) {
            player.play()
         } else {
            player.pause()
         }
      },

      checkInitialLetter() {
         if (!document.body.classList.contains('single-text')) {
            return
         }

         const allBlocks = document.querySelectorAll(
            '#content > *',
         ) as NodeListOf<HTMLElement>

         if (
            'P' !== allBlocks[0].tagName ||
            allBlocks[0].clientHeight < 70 ||
            (allBlocks[0].style.textAlign !== 'justify' &&
               !allBlocks[0].classList.contains('has-text-align-justify'))
         ) {
            return
         }

         const firstParagraph = allBlocks[0].textContent
         let spaceBreak = 0
         if (firstParagraph.slice(0, 1) === '—') {
            spaceBreak = 2
         }

         let rawInitialLetters = firstParagraph.slice(
            0,
            firstParagraph.indexOf(' ', spaceBreak),
         )

         // if (rawInitialLetters.length > 2 + spaceBreak) {
         //    rawInitialLetters = rawInitialLetters.slice(0, 1 + spaceBreak)
         // }

         const initialLetter =
            '<span class="initial-letter">' + rawInitialLetters + '</span>'

         allBlocks[0].innerHTML = allBlocks[0].innerHTML.replace(
            rawInitialLetters,
            initialLetter,
         )

         allBlocks[0].classList.add('p-with-initial-letter')
      },

      async loadVideoGallery() {
         const perPage = 12
         const { data } = await this.$rest.get(`${moon.apiUrl}/videos`)

         this.videos.all = data

         const updateVideos = (term = '', tag = '') => {
            if ('Assuntos' === tag) {
               tag = ''
            }

            this.$do('scroll', '#search-videos')

            this.videos.filtered = this.videos.all

            if (term.length > 2 || tag.length > 0) {
               //@ts-expect-error
               term = this.$normalize(term)

               this.videos.filtered = this.videos.all.filter((video) => {
                  const hasTag =
                     tag.length && video.Tags.length
                        ? video.Tags.includes(tag)
                        : true

                  //@ts-expect-error
                  const title = this.$normalize(video.VideoTitle)
                  if (title.includes(term)) {
                     return title.includes(term) && hasTag
                  }

                  //@ts-expect-error
                  const tags = this.$normalize(video.Tags.join(' '))
                  if (tags.includes(term)) {
                     return tags.includes(term) && hasTag
                  }

                  return false && hasTag
               })
            }

            this.videos.totalPages = Math.ceil(this.videos.filtered.length / perPage)

            this.videos.paged = this.videos.filtered.slice(
               this.videos.page * perPage,
               this.videos.page * perPage + perPage,
            )
         }

         const updateCategories = (videos) => {
            this.videos.categories = []
            this.videos.categories.push('Assuntos')

            videos.map((video) => {
               video.Tags.map((tag) => {
                  if (!this.videos.categories.includes(tag) && tag.length) {
                     this.videos.categories.push(tag)
                  }
               })
            })

            this.videos.categories.sort()
         }

         updateVideos()
         this.$watch('videos.searchTerm', (term) => {
            this.videos.page = 0
            updateVideos(term, this.videos.cat)
         })

         this.$watch('videos.page', () => {
            updateVideos(this.videos.searchTerm, this.videos.cat)
         })

         this.$watch('videos.cat', (cat) => {
            this.videos.page = 0
            updateVideos(this.videos.searchTerm, cat)
         })

         updateCategories(this.videos.filtered)
         this.$watch('videos.filtered', (videos) => {
            updateCategories(videos)
         })

         this.$watch('videos.current', (current) => {
            if (!current.VideoPlaylist) {
               this.videos.playlist = []
               return
            }

            this.videos.playlist = this.videos.all.filter(
               (video) => video.VideoPlaylist === current.VideoPlaylist,
            )

            this.videos.playlist.sort(
               (a, b) => a.VideoPlaylistOrder - b.VideoPlaylistOrder,
            )
         })
      },

      enableBookmark() {
         if (!document.body.classList.contains('single-text')) {
            return
         }

         document.querySelectorAll('#content > *').forEach((el, item) => {
            const block = `block-${item}`
            el.id = block

            if (
               this.bookmark !== null &&
               this.currentUrl === this.bookmark.url &&
               block === this.bookmark.block
            ) {
               el.classList.add('actual-bookmark')
            }

            el.addEventListener('click', (elEvent) => {
               if (
                  this.bookmark !== null &&
                  this.currentUrl === this.bookmark.url &&
                  this.bookmark.block === block
               ) {
                  this.cleanBookmark()
                  return
               }

               this.cleanBookmark()

               this.bookmark = { url: this.currentUrl, block }

               //@ts-expect-error
               elEvent.target.classList.add('actual-bookmark')
            })
         })

         if (location.hash === '#bookmark') {
            this.openBookmark()
         }
      },

      cleanBookmark() {
         document
            .querySelectorAll('#content > *')
            .forEach((singleBlock) =>
               singleBlock.classList.remove('actual-bookmark'),
            )

         this.bookmark = { url: '', block: '' }

         history.pushState(null, '', this.currentUrl)
      },

      openBookmark() {
         if (0 === this.bookmark.url.length) {
            return
         }

         if (this.bookmark.url !== this.currentUrl) {
            location.href = this.bookmark.url + '#bookmark'
         }

         setTimeout(() => {
            this.$do('scroll', '#' + this.bookmark.block)
         }, 111)
      },

      toggleTheme() {
         const color = document.documentElement.classList.contains('dark')
            ? 'light'
            : 'dark'

         if (color.length) {
            localStorage.setItem('theme', color)
         } else {
            localStorage.removeItem('theme')
         }
         //@ts-expect-error
         changeTheme()
      },

      copy(url: string) {
         this.$do([
            { action: 'copy', content: url },
            { action: 'toast', content: 'Link copiado!' },
         ])
      },

      async getRandom(query: string) {
         const { data } = await this.$rest.get(
            'https://ctrl.altvers.net/api/random/v1/' + query,
         )
         const sorted = data[Math.floor(Math.random() * data.length)]

         return sorted.name
      },

      async getYoutube(videoID: string) {
         const link = `https://www.youtube.com/watch?v=${videoID}`
         const { data } = await this.$rest.get(
            `https://youtube.com/oembed?url=${link}&format=json`,
         )

         let { title } = data
         title = title.replace(/\(.*\)|\[.*\]/i, '').trim()

         return `<a href="${link}" target="_blank"><i class="ri-youtube-fill"></i> ${title}</a>`
      },

      checkTitle() {
         if (!document.body.classList.contains('single-text')) {
            return
         }

         if (null === document.querySelector('.fullscreen-image')) {
            this.$refs.singleTitle.classList.add('!static')
            return
         }

         const elem = document.getElementById('content')
         const rect = elem.getBoundingClientRect()
         const midPoint = rect.top <= this.midPoint
         const small = window.innerWidth <= 1280

         if (midPoint || small) {
            this.$refs.singleTitle.classList.add('!static')
         } else {
            this.$refs.singleTitle.classList.remove('!static')
         }
      },

      doLogin() {
         this.$rest.post(moon.apiUrl + '/enter')
      },

      openMenu() {
         const menu = document.getElementById('menu') as HTMLDialogElement
         menu.classList.add('closing')
         menu.showModal()
         menu.classList.remove('closing')
      },

      closeMenu() {
         const menu = document.getElementById('menu') as HTMLDialogElement
         menu.classList.add('closing')
         setTimeout(() => {
            menu.close()
            menu.classList.remove('closing')
         }, 333)
      },

      checkUser() {
         //@ts-expect-error
         const token = document.getElementById('token').value

         return this.$rest.post(moon.apiUrl + '/check?_wpnonce=' + moon.nonce, {
            //@ts-expect-error
            sign_method: this.$store.login.method,
            //@ts-expect-error
            join: document.getElementById('join') ? true : false,
            token,
         })
      },
   }
})

Alpine.store('login', {
   method: '',
})

window.handleGoogleToken = (response) => {
   //@ts-expect-error
   Alpine.store('login').method = 'google'
   //@ts-expect-error
   document.getElementById('token').value = response.credential
}

window.handleFbToken = (response) => {
   if (!response.authResponse) {
      return
   }

   //@ts-expect-error
   Alpine.store('login').method = 'facebook'
   //@ts-expect-error
   document.getElementById('token').value = response.authResponse.accessToken
}

// document.addEventListener('AppleIDSignInOnSuccess', (event) => {})

Alpine.start()
