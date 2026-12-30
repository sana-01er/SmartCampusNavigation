#include <stdio.h>

#define V 8
#define INF 999999

char *locations[V] = {
    "Main Gate",
    "Library",
    "CSE Block",
    "Computer Lab",
    "Auditorium",
    "Canteen",
    "Parking Area",
    "Admin Block"
};

int graph[V][V];

void initializeGraph()
{
    int i, j;

    for (i = 0; i < V; i++)
        for (j = 0; j < V; j++)
            graph[i][j] = INF;

    for (i = 0; i < V; i++)
        graph[i][i] = 0;

    graph[0][1] = graph[1][0] = 180;
    graph[0][6] = graph[6][0] = 90;
    graph[0][7] = graph[7][0] = 140;
    graph[1][2] = graph[2][1] = 120;
    graph[1][4] = graph[4][1] = 210;
    graph[1][7] = graph[7][1] = 100;
    graph[2][3] = graph[3][2] = 60;
    graph[2][5] = graph[5][2] = 190;
    graph[3][5] = graph[5][3] = 130;
    graph[4][5] = graph[5][4] = 110;
    graph[4][7] = graph[7][4] = 160;
    graph[5][6] = graph[6][5] = 230;
    graph[6][7] = graph[7][6] = 170;
}

void displayLocations()
{
    int i;

    printf("\n--- CAMPUS LOCATIONS ---\n");

    for (i = 0; i < V; i++)
        printf("%d. %s\n", i + 1, locations[i]);
}

void displayConnections()
{
    int i, j;

    printf("\n--- DIRECT CONNECTIONS ---\n");

    for (i = 0; i < V; i++)
    {
        for (j = i + 1; j < V; j++)
        {
            if (graph[i][j] != INF)
                printf("%s <--> %s : %d metres\n",
                       locations[i], locations[j], graph[i][j]);
        }
    }
}

int findNearestUnvisited(int distance[], int visited[])
{
    int min = INF;
    int index = -1;
    int i;

    for (i = 0; i < V; i++)
    {
        if (!visited[i] && distance[i] < min)
        {
            min = distance[i];
            index = i;
        }
    }

    return index;
}

void findShortestPath(int source, int destination)
{
    int distance[V];
    int visited[V] = {0};
    int parent[V];
    int path[V];

    int i, count, current, pathLength = 0;

    for (i = 0; i < V; i++)
    {
        distance[i] = INF;
        parent[i] = -1;
    }

    distance[source] = 0;

    for (count = 0; count < V - 1; count++)
    {
        current = findNearestUnvisited(distance, visited);

        if (current == -1)
            break;

        visited[current] = 1;

        for (i = 0; i < V; i++)
        {
            if (!visited[i] &&
                graph[current][i] != INF &&
                distance[current] + graph[current][i] < distance[i])
            {
                distance[i] = distance[current] + graph[current][i];
                parent[i] = current;
            }
        }
    }

    if (distance[destination] == INF)
    {
        printf("\nNo route found.\n");
        return;
    }

    current = destination;

    while (current != -1)
    {
        path[pathLength++] = current;
        current = parent[current];
    }

    printf("\n--- SHORTEST ROUTE ---\n");

    for (i = pathLength - 1; i >= 0; i--)
    {
        printf("%s", locations[path[i]]);

        if (i > 0)
            printf(" -> ");
    }

    printf("\nTotal Distance: %d metres\n", distance[destination]);
}

int main()
{
    int choice, source, destination;

    initializeGraph();

    while (1)
    {
        printf("\n===== SMART CAMPUS NAVIGATION SYSTEM =====\n");
        printf("1. Display Campus Locations\n");
        printf("2. Display Direct Connections\n");
        printf("3. Find Shortest Route\n");
        printf("4. Exit\n");

        printf("Enter your choice: ");

        if (scanf("%d", &choice) != 1)
        {
            printf("Invalid input. Please enter a number.\n");
            while (getchar() != '\n');
            continue;
        }

        switch (choice)
        {
            case 1:
                displayLocations();
                break;

            case 2:
                displayConnections();
                break;

            case 3:
                displayLocations();

                printf("\nEnter source location number: ");
                if (scanf("%d", &source) != 1)
                {
                    printf("Invalid input.\n");
                    while (getchar() != '\n');
                    break;
                }

                printf("Enter destination location number: ");
                if (scanf("%d", &destination) != 1)
                {
                    printf("Invalid input.\n");
                    while (getchar() != '\n');
                    break;
                }

                if (source < 1 || source > V ||
                    destination < 1 || destination > V)
                {
                    printf("Invalid location number.\n");
                    break;
                }

                findShortestPath(source - 1, destination - 1);
                break;

            case 4:
                printf("\nThank you for using Smart Campus Navigation System!\n");
                return 0;

            default:
                printf("Invalid choice. Try again.\n");
        }
    }

    return 0;
}

