package Data_base_interaction_modules;

import java.io.IOException;
import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;

public class ServerManager 
{
    private QueryController queryController;
    private HttpServer localServer = null;

    public ServerManager( QueryController queryController )
    {
        this.queryController = queryController;
    }

    public void start() throws IOException
    {
        localServer = HttpServer.create( new InetSocketAddress( 8080 ), 0 );
        localServer.createContext( "/api/decor-item-model-parameters", this.queryController );
        localServer.start();
    }
}
