// declaration.d.ts
declare module '*.scss'

interface Window {
    __cmp?: (command: string, parameters?: unknown) => void;
    __tcfapi?: unknown;
    nitroAds?: {
        loaded?: boolean;
        addUserToken?: (token: string) => void;
        createAd?: (slotId: string, config: Record<string, unknown>) => void;
        removeAd?: (slotId: string) => void;
        queue?: [string, unknown[]][];
    };
    __npcmp?: (command: string) => void;
    _paq?: { push(command: unknown[]): unknown };
    refId?: string;
    __billingInitialized?: boolean;
    AndroidBilling?: {
        isAvailable(): boolean;
        purchaseProduct(productId: string): void;
    };
}

interface WindowEventMap {
    androidBillingReady: Event;
    androidBillingSuccess: CustomEvent<{
        productId: string;
        purchaseToken: string;
    }>;
    androidBillingError: CustomEvent<{
        error: string;
    }>;
}

interface Player {
    name: string
    uuid: string
    iconUrl?: string
}

interface Enchantment {
    id: number
    name?: string
    level?: number
    color?: string
}

interface Reforge {
    id: number
    name?: string
}

interface Item {
    tag: string
    tier?: string
    name?: string
    category?: string
    iconUrl?: string
    bazaar?: boolean
}

interface FavoriteItemEntry {
    tag: string
    name?: string
    iconUrl?: string
    bazaar?: boolean
    addedAt?: string
}

interface FavoriteItemEntry {
    tag: string
    name?: string
    iconUrl?: string
    bazaar?: boolean
    addedAt?: string
}

interface ItemPrice {
    item: Item
    end: Date
    price: number
}

interface AuctionDetails {
    auction: Auction
    claimed: boolean
    count: number
    start: Date
    auctioneer: Player
    profileId: string
    coop: string[]
    bids: ItemBid[]
    anvilUses: number
    reforge: string
    enchantments: Enchantment[]
    nbtData: any
    itemCreatedAt: Date
    start: Date
    uuid: string
}

interface AuctionCraftCostPart {
    itemTag?: string
    name: string
    count: number
    price: number
}

interface AuctionCraftCost {
    /** Cost of a single item; undefined if the base item has no known price */
    total?: number
    parts: AuctionCraftCostPart[]
    loadedAt: Date
}

interface Auction {
    uuid: string
    highestBid: number
    startingBid: number
    item: Item
    end: Date
    bin: boolean
}

interface ActiveAuctionPreview {
    uuid: string
    tag: string
    itemName: string
    tier?: string
    bin: boolean
    startingBid: number
    highestBidAmount: number
    start: Date
    end: Date
    count: number
    auctioneerId: string
    highlights: { [key: string]: string }
    /** resolved server side; absent for unknown sellers */
    playerName?: string
}

interface ActiveQuerySuggestion {
    kind: 'armorSet' | 'item'
    key: string
    label: string
}

interface ActiveAuctionQueryResult {
    items: ActiveAuctionPreview[]
    totalCount: number
    tagCounts: { [tag: string]: number }
    /** effective tag set after armorSet/categories expansion, empty = all items */
    resolvedTags: string[]
    fromStore: boolean
    snapshotAt?: Date
    /** optional narrowing the user may pick, empty when none */
    suggestions: ActiveQuerySuggestion[]
}

interface ResolvedActiveQuery {
    tags: string[]
    armorSet: string | null
    filters: { [key: string]: string }
    itemNameContains: string | null
    description: string
    suggestions: ActiveQuerySuggestion[]
}

interface ActiveAuctionCount {
    count: number
    ready: boolean
    snapshotAt?: Date
}

interface RecentAuction {
    end: Date
    price: number
    seller: Player
    uuid: string
    playerName: string
}

interface ItemBid {
    auctionId: string
    bidder: Player
    amount: number
    timestamp: Date
    profileId?: string
    bin: boolean
}

interface BidForList {
    uuid: string
    highestOwn: number
    highestBid: number
    item: Item
    end: Date
    bin: boolean
}

interface PlayerDetails {
    bids: ItemBid[]
    auctions: Auction[]
}

interface ItemFilter {
    [key: string]: string
    _hide?: boolean
    _sellerName?: string
}

interface FilterOptions {
    name: string
    options: string[]
    type: FilterType
    description: string | null
}

interface ItemPrice {
    min: number
    max: number
    avg: number
    volume: number
    time: Date
}

interface SearchResultItem {
    dataItem: {
        iconUrl: string
        name: string
        _imageLoaded?: boolean
    }
    type: string
    route: string
    urlSearchParams?: URLSearchParams
    id: string
    isPreviousSearch?: boolean
    pinned?: boolean
    previousSearchKey?: string
    tier: string
    /** only set for type 'page' results */
    iconKey?: string
    description?: string
    exact?: boolean
}

interface FlipAuction {
    uuid: string
    median: number
    profit: number
    cost: number
    volume: number
    showLink: boolean
    item: Item
    bin: boolean
    sold?: boolean
    sellerName: string
    lowestBin: number
    secondLowestBin: number
    isCopied?: boolean
    props?: string[]
    finder: number
}

interface FlipperFilter {
    onlyBin?: boolean
    minProfit?: number
    minProfitPercent?: number
    minVolume?: number
    maxCost?: number
    onlyUnsold?: boolean
}

interface MinionRankingOptions {
    offlineHours: number
    budget?: number
    sell: 'offer' | 'instant' | 'npc'
    buy: 'instant' | 'order'
    objective: 'coins' | 'experience'
    speedBoost: number
    hopper: 'none' | 'budget' | 'enchanted'
    compaction: boolean
    derpy: boolean
    limit: number
}

interface MinionRanking {
    name?: string
    tier: number
    coinsPerDay: number
    experiencePerDay: number
    setupCost: number
    paybackDays?: number | null
    secondsBetweenHarvests: number
    hoursToFill: number
    storageLimited: boolean
    compacted: boolean
    missingRequirements?: string[] | null
    unpricedIngredients?: string[] | null
    productTags?: string[] | null
    itemPages?: string[] | null
}

interface MinionRankingResponse {
    minions?: MinionRanking[] | null
    generatedAt: string
}

interface API {
    search(searchText: string): Promise<SearchResultItem[]>
    trackSearch(fullSearchId: string, fullSearchType: string): void
    getItemImageUrl(item: Item): string
    getItemDetails(itemTag: string): Promise<Item>
    getItemPrices(itemTagOrName: string, fetchSpan: DateRange, itemFilter?: ItemFilter): Promise<ItemPrice[]>
    getAuctions(uuid: string, page: number = 0, itemFilter?: ItemFilter): Promise<Auction[]>
    searchActiveAuctions(params: { [key: string]: string | number | undefined }): Promise<ActiveAuctionQueryResult>
    getActiveAuctionCount(): Promise<ActiveAuctionCount>
    resolveActiveQuery(q: string): Promise<ResolvedActiveQuery>
    subscribeActiveAuctions(
        tags: string[],
        filter: { [key: string]: string },
        knownUuids: string[],
        onAuction: (auction: ActiveAuctionPreview) => void,
        onGone: (gone: { uuid: string; reason: string }) => void,
        onErrorCallback?: Function
    ): void
    getBids(uuid: string, page: number = 0, itemFilter?: ItemFilter): Promise<BidForList[]>
    getEnchantments(): Promise<Enchantment[]>
    getAuctionDetails(auctionUUID: string): Promise<{ parsed: AuctionDetails; original: any }>
    getPlayerName(uuid: string): Promise<string>
    setConnectionId(): Promise<void>
    getVersion(): Promise<string>
    subscribe(topic: string, type: SubscriptionType[], targets: Pick<NotificationTarget, 'id' | 'name' | 'isDisabled'>[], price?: number, itemFilter?: ItemFilter): Promise<void>
    unsubscribe(subscription: Subscription): Promise<void>
    getNotificationListener(): Promise<NotificationListener[]>
    loginWithToken(id: string): Promise<string>
    getRecentAuctions(itemTag: string, itemFilter: ItemFilter): Promise<RecentAuction[]>
    getFlips(): Promise<FlipAuction[]>
    subscribeFlips(
        restrictionList: FlipRestriction[],
        filter: FlipperFilter,
        flipSettings: FlipCustomizeSettings,
        flipCallback?: Function,
        soldCallback?: Function,
        nextUpdateNotificationCallback?: Function,
        onSubscribeSuccessCallback?: Function,
        onErrorCallback?: Function,
        forceSettingsUpdate: boolean = false
    ): void
    subscribeFlipsAnonym(
        restrictionList: FlipRestriction[],
        filter: FlipperFilter,
        flipSettings: FlipCustomizeSettings,
        flipCallback?: Function,
        soldCallback?: Function,
        nextUpdateNotificationCallback?: Function,
        onSubscribeSuccessCallback?: Function
    ): void
    unsubscribeFlips(): Promise<void>
    subscribeAuctionUpdates(auctionUUID: string, onUpdate: (auctionDetails: AuctionDetails) => void, onErrorCallback?: Function): void
    subscribeSoldAuctions(
        itemTag: string,
        itemFilter: ItemFilter,
        onSold: (auction: RecentAuction) => void,
        onErrorCallback?: Function
    ): void
    unsubscribeUpdates(): void
    getFilters(tag: string): Promise<FilterOptions[]>
    getNewAuctions(): Promise<Auction[]>
    getEndedAuctions(): Promise<Auction[]>
    getPopularSearches(): Promise<PopularSearch[]>
    getNewItems(): Promise<Item[]>
    getNewPlayers(): Promise<Player[]>
    getFlipBasedAuctions(flipUUID: string): Promise<Auction[]>
    getRefInfo(): Promise<RefInfo>
    setRef(refId: string, programVersion: string, locale: string): Promise<void>
    getActiveAuctions(item: Item, order: string, filter?: ItemFilter): Promise<RecentAuction[]>
    connectMinecraftAccount(playerUUID: string): Promise<MinecraftConnectionInfo>
    getAccountInfo(): Promise<AccountInfo>
    itemSearch(searchText: string): Promise<SearchResultItem[]>
    authenticateModConnection(conId: string, googleToken: string): Promise<void>
    getFlipUpdateTime(): Promise<Date>
    playerSearch(playerName: string): Promise<Player[]>
    sendFeedback(feedbackKey: string, feedback: any): Promise<void>
    getProfitableCrafts(): Promise<ProfitableCraft[]>
    getCraftAcquisitionPlan(itemTag: string, quantity?: number, forceCraft?: boolean): Promise<CraftAcquisitionPlan>
    getAuctionCraftCost(auction: any): Promise<AuctionCraftCost>
    getBestMinions(options: MinionRankingOptions): Promise<MinionRankingResponse>
    getLowSupplyItems(): Promise<LowSupplyItem[]>
    sendFeedback(feedbackKey: string, feedback: any): Promise<void>
    triggerPlayerNameCheck(playerUUID: string): Promise<void>
    getPlayerProfiles(playerUUID): Promise<SkyblockProfile[]>
    getCraftingRecipe(itemTag: string): Promise<CraftingRecipe>
    getLowestBin(itemTag: string): Promise<LowestBin>
    flipFilters(tag: string): Promise<FilterOptions[]>
    getBazaarTags(): Promise<string[]>
    getPreloadFlips(): Promise<FlipAuction[]>
    getItemPriceSummary(itemTag: string, filter: ItemFilter): Promise<ItemPriceSummary>
    purchaseWithCoflcoins(productId: string, googleToken: string, count?: number, declaration?: ServicePurchaseDeclaration): Promise<void>
    getTermsStatus(locale: 'en' | 'de', token?: string, forceRefresh?: boolean): Promise<TermsStatus>
    acceptTerms(version: string, hash: string, source: string, locale: 'en' | 'de', token?: string): Promise<TermsStatus>
    subscribeCoflCoinChange()
    getCoflcoinBalance(): Promise<number>
    setFlipSetting(identifier: string, value: any): Promise<void>
    getKatFlips(): Promise<KatFlip[]>
    getTrackedFlipsForPlayer(playerUUID: string, from?: Date, to?: Date): Promise<FlipTrackingResponse>
    getBazaarSnapshot(itemTag: string, timestamp?: string | number | Date, shouldReportError?: (error: any) => boolean): Promise<BazaarSnapshot>
    getBazaarPrices(itemTag: string, fetchSpan: DateRange): Promise<BazaarPrice[]>
    getBazaarPricesByRange(itemTag: string, startDate: Date | string | number, endDate: Date | string | number): Promise<BazaarPrice[]>
    getPrivacySettings(): Promise<PrivacySettings>
    setPrivacySettings(settings: PrivacySettings): Promise<void>
    checkRat(hash: string): Promise<RatCheckingResponse>
    getPremiumProducts(forceRefresh?: boolean): Promise<PremiumProduct[]>
    getItemNames(items: Item[]): Promise<{ [key: string]: string }>
    checkFilter(auction: AuctionDetails, filter: ItemFilter): Promise<boolean>
    refreshLoadPremiumProducts(callback: (products: PremiumProduct[]) => void, onError?: () => void)
    getRelatedItems(tag: string): Promise<Item[]>
    getOwnerHistory(uid: string): Promise<OwnerHistory[]>
    getMayorData(start: Date, end: Date): Promise<MayorData[]>
    getPlayerInventory(): Promise<InventoryData[]>
    createTradeOffer(playerUUID: string, offer?: InventoryData, wantedItems?: WantedItem[], offeredCoins?: number): Promise<void>
    getTradeOffers(onlyOwn: boolean, filter?: ItemFilter): Promise<TradeObject[]>
    deleteTradeOffer(tradeId: string): Promise<void>
    getTransactions(): Promise<Transaction[]>
    getPlayerNames(uuids: string[]): Promise<{ [key: string]: string }>
    getNotificationTargets(): Promise<NotificationTarget[]>
    addNotificationTarget(target: NotificationTarget): Promise<NotificationTarget>
    deleteNotificationTarget(target: NotificationTarget): Promise<void>
    updateNotificationTarget(target: NotificationTarget): Promise<NotificationTarget>
    sendTestNotification(target: NotificationTarget): Promise<void>
    getNotificationSubscriptions(): Promise<NotificationSubscription[]>
    createNotificationSubscription(subscription: NotificationSubscription): Promise<NotificationSubscription>
    deleteNotificationSubscription(subscription: NotificationSubscription): Promise<void>
    getPublishedConfigs(): Promise<string[]>
    loadConfig(configName: string): Promise<void>
    updateConfig(configName: string, updateNotes: string = ''): Promise<void>
    requestArchivedAuctions(itemTag: string, itemFilter?: ItemFilter): Promise<ArchivedAuctionResponse>
    exportArchivedAuctionsData(itemTag: string, itemFilter: ItemFilter, discordWebhookUrl: string, flags: string[]): Promise<void>
    getLinkvertiseLink(provider?: string): Promise<string>
    getPremiumSubscriptions(): Promise<PremiumSubscription[]>
    cancelPremiumSubscription(id: string): Promise<void>
    getCraftInstructions(itemTag: string): Promise<CraftingInstructions>
    deleteAccount(): Promise<AccountDeletionResult>
}

interface CacheUtils {
    getFromCache(type: string, data: string): Promise<ApiResponse | null>
    setIntoCache(type: string, data: string, response: ApiResponse, maxAge: number = 0): void
    checkForCacheClear(): void
    clearAll(): void
}

interface ApiResponse {
    type: string
    data: any
    mId?: number
    maxAge?: number
}

interface Product {
    productId: string
    title: string
    description: string
    cost: number
    ownershipSeconds?: number
}

interface PopularSearch {
    title: string
    url: string
    img: string
}

interface RefInfo {
    oldInfo: {
        refId: string
        count: number
        receivedTime: number
        receivedHours: number
        bougthPremium: number
    }
    purchasedCoins: number
    referedCount: number
    referredBy?: string
    validatedMinecraft: number
}

interface FreeFlipperMissInformation {
    totalFlips: number
    missedFlipsCount: number
    missedEstimatedProfit: number
    estimatedProfitCopiedAuctions: number
    totalProfit: number
}

interface AccountInfo {
    email: string
    mcId?: string
    mcName?: string
}
interface FlipCustomizeSettings {
    hideCost?: boolean
    hideLowestBin?: boolean
    hideSecondLowestBin?: boolean
    hideMedianPrice?: boolean
    hideSeller?: boolean
    hideEstimatedProfit?: boolean
    hideVolume?: boolean
    maxExtraInfoFields?: number
    hideCopySuccessMessage?: boolean
    useLowestBinForProfit?: boolean
    disableLinks?: boolean
    justProfit?: boolean
    soundOnFlip?: boolean
    shortNumbers?: boolean
    hideProfitPercent?: boolean
    finders?: number[]
    blockTenSecMsg?: boolean
    hideModChat?: boolean
    hideSellerOpenBtn?: boolean
    hideLore?: boolean
    modFormat?: string
    modCountdown?: boolean
    blockExport?: boolean
    blockHighCompetition?: boolean
}

interface FlipRestriction {
    type: 'blacklist' | 'whitelist'
    item?: Item
    itemFilter?: ItemFilter
    isEdited?: boolean
    originalIndex?: number
    tags?: string[]
    order?: number
    itemKey?: string
    disabled?: boolean
}

interface MinecraftConnectionInfo {
    code: number
    isConnected: boolean
}

interface LowSupplyItem extends Item {
    supply: number
    medianPrice: number
    volume: number
}
interface ReloadFeedback {
    loadNewInformation: boolean
    somethingBroke: boolean
    otherIssue: boolean
    additionalInformation: string
}

interface SubscriptionCancelFeedback {
    stoppedPlayingSkyblock: boolean
    hasComplaint: boolean
    additionalInformation: string
}

interface ProfitableCraft {
    item: Item
    sellPrice: number
    craftCost: number
    ingredients: CraftingIngredient[]
    volume: number
    median: number
    requiredCollection?: CraftRequirement
    requiredSlayer?: CraftRequirement
}

interface CraftingIngredient {
    item: Item
    count: number
    cost: number
    type?: 'craft'
    ingredients?: CraftingIngredient[]
    buyOrderCost?: number
    craftCost?: number
    npcCapacity?: number
    npcUnitPrice?: number
    buyOrderCapacity?: number
    buyOrderUnitPrice?: number
    instaBuyCapacity?: number
    instaBuyUnitPrice?: number
    absoluteCount?: number
    acquisitionPlan?: CraftAcquisitionPlan
}

interface CraftAcquisitionFill {
    source: 'npc' | 'order' | 'insta'
    quantity: number
    unitPrice: number
    cost: number
}

interface CraftAcquisitionPlan {
    itemId: string
    quantity: number
    cost: number
    enough: boolean
    method: string
    directBuyCost: number
    directBuyEnough: boolean
    craftCost: number
    craftEnough: boolean
    craftedQuantity: number
    purchases: CraftAcquisitionFill[]
    ingredients: CraftAcquisitionPlan[]
}

interface CraftRequirement {
    name: string
    level: number
}

interface SkyblockProfile {
    cuteName: string
    current: boolean
    id: string
}
interface CraftingRecipe {
    A1: CraftingRecipeSlot | undefined
    A2: CraftingRecipeSlot | undefined
    A3: CraftingRecipeSlot | undefined
    B1: CraftingRecipeSlot | undefined
    B2: CraftingRecipeSlot | undefined
    B3: CraftingRecipeSlot | undefined
    C1: CraftingRecipeSlot | undefined
    C2: CraftingRecipeSlot | undefined
    C3: CraftingRecipeSlot | undefined
}

interface CraftingRecipeSlot {
    tag: string
    count: number
}

interface LowestBin {
    lowest: number
    secondLowest: number
}

interface GoogleProfileInfo {
    name?: string
    email?: string
    imageUrl?: string
}

interface ItemPriceSummary {
    min: number
    median: number
    mean: number
    mode: number
    volume: number
    max: number
}

interface ItemPriceMovement {
    tag: string
    recent: number
    monthly: number
    volume: number
    now: number
    lastUpdated?: Date
}

interface KatFlipCoreData {
    hours: number
    materials?: Record<string, number>
    amount: number
    item: Item
}

interface KatFlip {
    volume: number
    median: number
    upgradeCost: number
    materialCost: number
    originAuctionUUID: string
    coreData: KatFlipCoreData
    targetRarity: string
    profit: number
    referenceAuctionUUID: string
    purchaseCost: number
    cost: number
    originAuctionName: string
}

interface FlipTrackingPropertyChange {
    description: string
    effect: number
}

interface FlipTrackingFlip {
    pricePaid: number
    soldFor: number
    uId: number
    originAuction: string
    soldAuction: string
    finder: FlipFinder
    item: Item
    sellTime: Date
    buyTime: Date
    profit: number
    propertyChanges: FlipTrackingPropertyChange[]
    flags: Set
}

interface FlipTrackingResponse {
    flips: FlipTrackingFlip[]
    totalProfit: number
}

interface BazaarOrder {
    amount: number
    pricePerUnit: number
    orders: number
}

interface BazaarPriceData {
    max: number
    min: number
    price: number
    volume: number
    moving: number
}

interface BazaarPrice {
    buyData: BazaarPriceData
    sellData: BazaarPriceData
    timestamp: Date
}

interface BazaarSnapshotData {
    orderCount: number
    price: number
    volume: number
    moving: number
}

interface BazaarSnapshot {
    item: Item
    buyData: BazaarSnapshotData
    sellData: BazaarSnapshotData
    timeStamp: Date
    buyOrders: BazaarOrder[]
    sellOrders: BazaarOrder[]
}

enum DateRange {
    ACTIVE = 'active',
    DAY = 'day',
    MONTH = 'month',
    WEEK = 'week',
    YEAR = 'year',
    ALL = 'ALL'
}

interface PrivacySettings {
    chatRegex: 'string'
    collectChat: boolean
    collectInventory: boolean
    collectTab: boolean
    collectScoreboard: boolean
    allowProxy: boolean
    collectInvClick: boolean
    collectChatClicks: boolean
    collectLobbyChanges: boolean
    collectEntities: boolean
    extendDescriptions: boolean
    commandPrefixes: string[]
    autoStart: boolean
}

interface AccountDeletionResult {
    userId: string
    message: string
    erased: string[]
    retained: string[]
}

interface PremiumProduct {
    expires: Date
    productSlug: string
    ownerId?: string
    slotId?: number
    canManage?: boolean
}

type ServicePurchaseDeclaration = import('./api/_generated/skyApi.schemas').LegalDeclaration
type TermsStatus = import('./api/_generated/skyApi.schemas').TermsStatus

interface PremiumProductWithtimeDifference extends PremiumProduct {
    timeDifference: number
}

interface PremiumTypeOption {
    value: number
    label: string
    productId: string
    price: number
}

interface PremiumType {
    productId: string
    label: string
    durationString: string
    priority: PREMIUM_RANK
    options: PremiumTypeOption[]
}

interface RatCheckingResponse {
    rat: string
    md5return: string
}

interface OwnerHistory {
    seller: Player
    uuid: string
    buyer: Player
    timestamp: Date | null
    highestBid: number
    itemTag: string
}

interface Perk {
    description: string
    name: string
}

interface Mayor {
    key: string
    name: string
    perks: Perk[]
}

interface MayorData {
    start: Date
    end: Date
    winner: Mayor
    year: number
}

interface InventoryData {
    id: number
    itemName: string
    tag: string
    icon: string
    extraAttributes: { [key: string]: string }
    enchantments: { [key: string]: string }
    color: number
    description: string
    count: number
}

interface TradeObject {
    id: string
    playerUuid: string
    playerName: string
    buyerUuid: string
    item: InventoryData
    wantedItems: WantedItem[]
    wantedCoins: number
    timestamp: Date
    coins: number
}

interface WantedItem {
    tag: string
    itemName: string
    filters: ItemFilter | undefined
}

interface Transaction {
    productId: string
    reference: string
    amount: number
    timeStamp: Date
}

type NotificationType = 'WEBHOOK' | 'DISCORD' | 'DiscordWebhook' | 'FIREBASE' | 'EMAIL' | 'InGame' | 'DiscordWebhook'

type NotificationWhen = 'NEVER' | 'AfterFail' | 'ALWAYS'

interface NotificationTarget {
    id: number | undefined
    type: NotificaitonType | number
    when: NotificationWhen | number
    target: string | null
    name: string | null
    useCount: number
    // only used when passing targets into subscribe(): attaches the target's connection as disabled
    // (e.g. the in-game "never notify" marker, which must exist but must never be sent to)
    isDisabled?: boolean
}

interface SubscribePrefill {
    listener: NotificationListener
    targetIds: number[]
}

interface NotificationSubscription {
    sourceType: string
    id: number | undefined
    sourceSubIdRegex: string
    targets: {
        id: number
        name: string
        priority: number
        isDisabled: boolean
    }[]
}

interface ArchivedAuction {
    seller: Player
    price: number
    end: Date
    uuid: string
}

interface ArchivedAuctionResponse {
    auctions: ArchivedAuction[]
    queryStatus: 'Success' | 'NoResults' | 'Pending' | 'Partial'
}

interface PremiumSubscription {
    externalId: string
    endsAt?: Date
    productName: string
    slotCount?: number
    paymentAmount: string
    renewsAt: Date
    createdAt: Date
    /** lemonsqueezy, stripe, paypal or googleplay; undefined from an older backend */
    providerSlug?: string
    /** provider-hosted subscription management */
    manageUrl?: string
    /** false when a canceled subscription cannot be reactivated (PayPal); undefined keeps resuming available */
    canResume?: boolean
    /** false when the plan cannot be switched; undefined keeps plan changes available */
    canChangePlan?: boolean
    /** currency (ISO code) of the prices below */
    currency?: string
    /** length of the current term in weeks (4, 13 or 52); undefined when unknown */
    termWeeks?: number
    /** end of the term that is currently paid for; undefined from an older backend */
    currentTermEndsAt?: Date
    /** a 13 or 52 week subscription that can be renewed for one more term */
    canExtendLongTerm?: boolean
    extensionPrice?: number
    /** whether extensionPrice includes tax (included), is net (net) or carries none */
    extensionTaxTreatment?: 'included' | 'net' | 'none'
    /** price of the 4 week continuation after the long term */
    renewalPrice?: number
    /** an extension is booked until this date */
    extendedUntil?: Date
}

interface CraftingInstructions {
    itemTag: string
    recipe: CraftingRecipe
    copyCommands: { [key: string]: string }
    detailsPath: { [key: string]: string }
}
