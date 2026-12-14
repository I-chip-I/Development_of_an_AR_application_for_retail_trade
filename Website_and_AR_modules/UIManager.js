export class UIManager
{
    modelManager = null;
    sceneManager = null;
    rebootSystem = null;
    cataloguePage = document.getElementById( 'catalogue-page' );
    catalogueGrid = document.getElementById( 'catalogue-grid' );
    productCardPage = document.getElementById( 'product-card-page' );
    productCardTitle = document.getElementById( 'product-card-title' );

    constructor( modelManager, sceneManager, rebootSystem )
    {
        this.modelManager = modelManager;
        this.sceneManager = sceneManager;
        this.rebootSystem = rebootSystem;
    }
 
    //Method to initialize event handlers for user interaction with elements of catalogue and product card interfaces
    init()
    {
        this.catalogueGrid.addEventListener( 'click', ( event ) =>
        {
            const chosenCard = event.target.closest( '.product-card' );
            
            if ( chosenCard )
            {
                const cardName = chosenCard.querySelector( '.catalogue-product-title' ).innerText;
                
                this.openProductCardPage( cardName );
            }
        } );

        document.getElementById( 'close-button' ).addEventListener( 'click', () =>
        {
            this.closeProductCardPage();
        } );
    }

    //Method to switch the catalogue interface to the product card interface, set the product card title and call loadNewModel()
    async openProductCardPage( cardName )
    {
        this.cataloguePage.classList.add( "hidden" );
        this.productCardPage.classList.remove( "hidden" );
        this.productCardTitle.innerText = cardName;

        try
        {
            const environmentParameter = await this.modelManager.loadNewModel();

            if ( environmentParameter )
            {
                await this.sceneManager.loadNewEnvironment( environmentParameter );
            }
        }
        catch ( loadingError )
        {
            if ( this.productCardPage.classList.contains( "hidden" ) )
            {

            }
        }
    }

    //Method to change the AR button design and position manually
    changeARButtonDesign( arButton )
    {
        arButton.style.backgroundColor = '#1a3079';
        arButton.style.color = 'white';
        arButton.style.border = 'none';
        arButton.style.borderRadius = '12px';
        arButton.style.fontWeight = '600';
        arButton.style.whiteSpace = 'nowrap';
        arButton.style.display = 'block';
        arButton.style.width = '90%';
        arButton.style.padding = '16px';
        arButton.style.boxSizing = 'border-box';
        arButton.style.position = 'relative';
        arButton.style.margin = '0';
        arButton.style.left = '50%';
        arButton.style.right = 'auto';
        arButton.style.top = 'auto';
        arButton.style.bottom = 'auto';
        arButton.style.transform = 'none';
    }

    //Method to switch the product card interface to the catalogue interface and call this.rebootSystem( true )
    closeProductCardPage()
    {
        this.productCardPage.classList.add( "hidden" );
        this.cataloguePage.classList.remove( "hidden" );

        this.rebootSystem( true );
    }
}